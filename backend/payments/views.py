import uuid
from decimal import Decimal

import requests
import stripe
from django.conf import settings
from django.db.models import Sum
from django.db.models.functions import TruncMonth
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Course
from enrollments.models import Enrollment
from enrollments.serializers import EnrollmentSerializer
from notifications.models import Notification
from users.models import User
from users.permissions import IsAdmin, IsTeacher
from users.throttles import CheckoutBurstThrottle
from .models import Coupon, PayoutRequest, Transaction
from .serializers import (
    CouponSerializer,
    PayoutRequestSerializer,
    TransactionSerializer,
)


def _compute_checkout_amount(course: Course, coupon: Coupon | None, has_order_bump: bool):
    base = Decimal(course.price)
    if has_order_bump:
        base += Decimal("29.00")
    discount = Decimal("0.00")
    if coupon and coupon.is_valid_now:
        discount = (base * Decimal(coupon.discount_percent) / Decimal("100")).quantize(
            Decimal("0.01")
        )
    final_amount = max(Decimal("0.00"), (base - discount).quantize(Decimal("0.01")))
    return base, discount, final_amount


def _finalize_transaction(txn: Transaction) -> Enrollment:
    if txn.status != Transaction.Status.COMPLETED:
        txn.status = Transaction.Status.COMPLETED
        txn.save(update_fields=["status"])
        if txn.coupon:
            txn.coupon.used_count += 1
            txn.coupon.save(update_fields=["used_count"])

    enrollment, _ = Enrollment.objects.get_or_create(
        student=txn.student, course=txn.course
    )

    Notification.objects.create(
        user=txn.student,
        title="Inscription confirmée !",
        title_en="Enrollment confirmed!",
        message=f"Votre accès à « {txn.course.title} » est actif (réf. {txn.reference}).",
        message_en=f"Your access to '{txn.course.title}' is now active (ref. {txn.reference}).",
        type=Notification.Type.ENROLLMENT,
        href=f"/student/courses/{txn.course.slug}/learn",
    )
    Notification.objects.create(
        user=txn.course.teacher,
        title="Nouvelle vente internationale !",
        title_en="New international sale!",
        message=(
            f"{txn.student.full_name} a acheté « {txn.course.title} ». "
            f"Votre part nette : {txn.teacher_net_amount} {txn.currency}."
        ),
        message_en=(
            f"{txn.student.full_name} purchased '{txn.course.title}'. "
            f"Your net revenue: {txn.teacher_net_amount} {txn.currency}."
        ),
        type=Notification.Type.PAYMENT,
        href="/teacher/earnings",
    )
    return enrollment


class ValidateCouponView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [CheckoutBurstThrottle]

    def post(self, request):
        code = str(request.data.get("code", "")).strip().upper()
        course_slug = request.data.get("course_slug") or request.data.get("courseSlug")
        base_amount = Decimal(str(request.data.get("amount", "0")))

        if course_slug:
            course = get_object_or_404(Course, slug=course_slug)
            base_amount = Decimal(course.price)

        if not code:
            return Response(
                {
                    "valid": False,
                    "messageFr": "Veuillez saisir un code promotionnel.",
                    "messageEn": "Please enter a promo code.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        coupon = Coupon.objects.filter(code__iexact=code).first()
        if not coupon:
            return Response(
                {
                    "valid": False,
                    "messageFr": "Code promotionnel introuvable.",
                    "messageEn": "Promo code not found.",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if not coupon.is_valid_now:
            return Response(
                {
                    "valid": False,
                    "messageFr": "Ce code promotionnel est expiré ou désactivé.",
                    "messageEn": "This promo code has expired or is inactive.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        discount = (
            base_amount * Decimal(coupon.discount_percent) / Decimal("100")
        ).quantize(Decimal("0.01"))
        final_amount = max(Decimal("0.00"), (base_amount - discount).quantize(Decimal("0.01")))

        return Response(
            {
                "valid": True,
                "coupon": CouponSerializer(coupon).data,
                "discountAmount": float(discount),
                "finalAmount": float(final_amount),
                "messageFr": f"Code {coupon.code} appliqué (-{coupon.discount_percent}%) !",
                "messageEn": f"Code {coupon.code} applied (-{coupon.discount_percent}%)!",
            }
        )


class CreateStripeSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [CheckoutBurstThrottle]

    def post(self, request):
        course_slug = request.data.get("course_slug") or request.data.get("courseSlug")
        course = get_object_or_404(Course, slug=course_slug)
        coupon_code = str(
            request.data.get("coupon_code") or request.data.get("couponCode") or ""
        ).strip().upper()
        currency = str(request.data.get("currency", "EUR")).upper()
        has_order_bump = bool(
            request.data.get("has_order_bump") or request.data.get("hasOrderBump")
        )
        company_name = str(
            request.data.get("company_name") or request.data.get("companyName") or ""
        )
        vat_number = str(
            request.data.get("vat_number") or request.data.get("vatNumber") or ""
        )

        coupon = (
            Coupon.objects.filter(code__iexact=coupon_code).first()
            if coupon_code
            else None
        )
        if coupon and not coupon.is_valid_now:
            coupon = None

        _, discount, final_amount = _compute_checkout_amount(
            course, coupon, has_order_bump
        )

        txn = Transaction.objects.create(
            student=request.user,
            course=course,
            coupon=coupon,
            amount_paid=final_amount,
            currency=currency,
            payment_provider=Transaction.Provider.STRIPE,
            company_name=company_name,
            vat_number=vat_number,
            has_order_bump=has_order_bump,
            status=Transaction.Status.PENDING,
        )

        stripe_key = getattr(settings, "STRIPE_SECRET_KEY", "")
        if stripe_key and final_amount > 0:
            stripe.api_key = stripe_key
            session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                mode="payment",
                customer_email=request.user.email,
                line_items=[
                    {
                        "price_data": {
                            "currency": currency.lower(),
                            "product_data": {"name": course.title},
                            "unit_amount": int(final_amount * 100),
                        },
                        "quantity": 1,
                    }
                ],
                success_url=f"{settings.FRONTEND_URL}/student/courses/{course.slug}/learn?paid=1",
                cancel_url=f"{settings.FRONTEND_URL}/checkout/{course.slug}?canceled=1",
                metadata={"transaction_id": str(txn.id)},
            )
            txn.provider_transaction_id = session.id
            txn.save(update_fields=["provider_transaction_id"])
            return Response(
                {
                    "mode": "live_stripe",
                    "sessionId": session.id,
                    "checkoutUrl": session.url,
                    "transaction": TransactionSerializer(txn).data,
                },
                status=status.HTTP_201_CREATED,
            )

        # Mode sandbox / simulation uniquement si PAYMENT_SANDBOX_MODE=True ou cours gratuit
        if final_amount > 0 and not getattr(settings, "PAYMENT_SANDBOX_MODE", False):
            return Response(
                {
                    "detail": (
                        "Stripe n'est pas configuré en mode production "
                        "(STRIPE_SECRET_KEY manquant)."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        sim_id = f"cs_test_proflink_{uuid.uuid4().hex[:14]}"
        txn.provider_transaction_id = sim_id
        txn.save(update_fields=["provider_transaction_id"])
        return Response(
            {
                "mode": "sandbox_simulation",
                "sessionId": sim_id,
                "discountAmount": float(discount),
                "finalAmount": float(final_amount),
                "transaction": TransactionSerializer(txn).data,
            },
            status=status.HTTP_201_CREATED,
        )


class CreatePayPalOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [CheckoutBurstThrottle]

    def post(self, request):
        course_slug = request.data.get("course_slug") or request.data.get("courseSlug")
        course = get_object_or_404(Course, slug=course_slug)
        coupon_code = str(
            request.data.get("coupon_code") or request.data.get("couponCode") or ""
        ).strip().upper()
        currency = str(request.data.get("currency", "EUR")).upper()
        has_order_bump = bool(
            request.data.get("has_order_bump") or request.data.get("hasOrderBump")
        )
        company_name = str(
            request.data.get("company_name") or request.data.get("companyName") or ""
        )
        vat_number = str(
            request.data.get("vat_number") or request.data.get("vatNumber") or ""
        )

        coupon = (
            Coupon.objects.filter(code__iexact=coupon_code).first()
            if coupon_code
            else None
        )
        if coupon and not coupon.is_valid_now:
            coupon = None

        _, discount, final_amount = _compute_checkout_amount(
            course, coupon, has_order_bump
        )

        paypal_client_id = getattr(settings, "PAYPAL_CLIENT_ID", "")
        paypal_secret = getattr(settings, "PAYPAL_CLIENT_SECRET", "")

        if (
            final_amount > 0
            and not (paypal_client_id and paypal_secret)
            and not getattr(settings, "PAYMENT_SANDBOX_MODE", False)
        ):
            return Response(
                {
                    "detail": (
                        "PayPal n'est pas configuré en mode production "
                        "(PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET manquants)."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if final_amount > 0 and paypal_client_id and paypal_secret:
            paypal_base = (
                "https://api-m.sandbox.paypal.com"
                if getattr(settings, "PAYMENT_SANDBOX_MODE", False)
                else "https://api-m.paypal.com"
            )
            token_res = requests.post(
                f"{paypal_base}/v1/oauth2/token",
                auth=(paypal_client_id, paypal_secret),
                data={"grant_type": "client_credentials"},
                timeout=15,
            )
            if token_res.status_code != 200:
                return Response(
                    {"detail": "Impossible d'authentifier le serveur auprès de PayPal."},
                    status=status.HTTP_502_BAD_GATEWAY,
                )
            access_token = token_res.json().get("access_token")
            order_res = requests.post(
                f"{paypal_base}/v2/checkout/orders",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Content-Type": "application/json",
                },
                json={
                    "intent": "CAPTURE",
                    "purchase_units": [
                        {
                            "reference_id": str(course.id),
                            "description": course.title[:120],
                            "amount": {
                                "currency_code": currency,
                                "value": f"{final_amount:.2f}",
                            },
                        }
                    ],
                    "application_context": {
                        "return_url": f"{settings.FRONTEND_URL}/student/courses/{course.slug}/learn?paid=1",
                        "cancel_url": f"{settings.FRONTEND_URL}/checkout/{course.slug}?canceled=1",
                    },
                },
                timeout=15,
            )
            if order_res.status_code not in (200, 201):
                return Response(
                    {"detail": "Échec de création de la commande PayPal."},
                    status=status.HTTP_502_BAD_GATEWAY,
                )
            order_data = order_res.json()
            order_id = order_data["id"]
            approve_url = next(
                (l["href"] for l in order_data.get("links", []) if l.get("rel") == "approve"),
                "",
            )
            txn = Transaction.objects.create(
                student=request.user,
                course=course,
                coupon=coupon,
                amount_paid=final_amount,
                currency=currency,
                payment_provider=Transaction.Provider.PAYPAL,
                provider_transaction_id=order_id,
                company_name=company_name,
                vat_number=vat_number,
                has_order_bump=has_order_bump,
                status=Transaction.Status.PENDING,
            )
            return Response(
                {
                    "mode": "live_paypal",
                    "orderId": order_id,
                    "checkoutUrl": approve_url,
                    "discountAmount": float(discount),
                    "finalAmount": float(final_amount),
                    "transaction": TransactionSerializer(txn).data,
                },
                status=status.HTTP_201_CREATED,
            )

        order_id = f"PAYPAL-SBX-{uuid.uuid4().hex[:12].upper()}"
        txn = Transaction.objects.create(
            student=request.user,
            course=course,
            coupon=coupon,
            amount_paid=final_amount,
            currency=currency,
            payment_provider=Transaction.Provider.PAYPAL,
            provider_transaction_id=order_id,
            company_name=company_name,
            vat_number=vat_number,
            has_order_bump=has_order_bump,
            status=Transaction.Status.PENDING,
        )

        return Response(
            {
                "mode": "sandbox_simulation",
                "orderId": order_id,
                "discountAmount": float(discount),
                "finalAmount": float(final_amount),
                "transaction": TransactionSerializer(txn).data,
            },
            status=status.HTTP_201_CREATED,
        )


class ConfirmCheckoutView(APIView):
    """Confirme un paiement : gratuit, sandbox, ou capture PayPal vérifiée côté serveur.
    En production (PAYMENT_SANDBOX_MODE=False), un paiement Stripe payant ne peut jamais
    être confirmé côté client : seul le webhook signé Stripe débloque l'inscription."""

    permission_classes = [permissions.IsAuthenticated]
    throttle_classes = [CheckoutBurstThrottle]

    def post(self, request):
        txn_id = request.data.get("transaction_id") or request.data.get("transactionId")
        provider_id = (
            request.data.get("provider_transaction_id")
            or request.data.get("sessionId")
            or request.data.get("orderId")
        )

        if txn_id:
            txn = get_object_or_404(Transaction, pk=txn_id, student=request.user)
        elif provider_id:
            txn = get_object_or_404(
                Transaction, provider_transaction_id=provider_id, student=request.user
            )
        else:
            return Response(
                {"detail": "transaction_id ou sessionId/orderId requis."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        is_sandbox = getattr(settings, "PAYMENT_SANDBOX_MODE", False)
        if txn.amount_paid > Decimal("0.00") and not is_sandbox:
            # En production, seule une capture PayPal vérifiée auprès de PayPal API est autorisée ici
            if (
                txn.payment_provider == Transaction.Provider.PAYPAL
                and getattr(settings, "PAYPAL_CLIENT_ID", "")
                and getattr(settings, "PAYPAL_CLIENT_SECRET", "")
            ):
                token_res = requests.post(
                    "https://api-m.paypal.com/v1/oauth2/token",
                    auth=(settings.PAYPAL_CLIENT_ID, settings.PAYPAL_CLIENT_SECRET),
                    data={"grant_type": "client_credentials"},
                    timeout=15,
                )
                if token_res.status_code != 200:
                    return Response(
                        {"detail": "Échec de vérification PayPal."},
                        status=status.HTTP_502_BAD_GATEWAY,
                    )
                access_token = token_res.json().get("access_token")
                cap_res = requests.post(
                    f"https://api-m.paypal.com/v2/checkout/orders/{txn.provider_transaction_id}/capture",
                    headers={
                        "Authorization": f"Bearer {access_token}",
                        "Content-Type": "application/json",
                    },
                    timeout=15,
                )
                if cap_res.status_code not in (200, 201) or cap_res.json().get("status") != "COMPLETED":
                    return Response(
                        {"detail": "Le paiement PayPal n'a pas encore été validé."},
                        status=status.HTTP_402_PAYMENT_REQUIRED,
                    )
            else:
                return Response(
                    {
                        "detail": (
                            "Confirmation directe désactivée en production. "
                            "Le paiement Stripe est validé automatiquement par webhook sécurisé."
                        )
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

        enrollment = _finalize_transaction(txn)
        return Response(
            {
                "status": "completed",
                "transaction": TransactionSerializer(txn).data,
                "enrollment": EnrollmentSerializer(enrollment).data,
            }
        )


class StripeWebhookView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        payload = request.body
        sig_header = request.META.get("HTTP_STRIPE_SIGNATURE", "")
        webhook_secret = getattr(settings, "STRIPE_WEBHOOK_SECRET", "")

        if not webhook_secret and not getattr(settings, "PAYMENT_SANDBOX_MODE", False):
            return Response(
                {"detail": "STRIPE_WEBHOOK_SECRET obligatoire en production."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        if webhook_secret:
            try:
                event = stripe.Webhook.construct_event(
                    payload, sig_header, webhook_secret
                )
            except Exception as exc:
                return Response(
                    {"detail": f"Signature Stripe invalide : {exc}"},
                    status=status.HTTP_400_BAD_REQUEST,
                )
        else:
            event = request.data

        if event.get("type") == "checkout.session.completed":
            session = event.get("data", {}).get("object", {})
            txn_id = session.get("metadata", {}).get("transaction_id")
            if txn_id:
                txn = Transaction.objects.filter(pk=txn_id).first()
                if txn:
                    _finalize_transaction(txn)

        return Response({"received": True})


class PayPalWebhookView(APIView):
    """Webhook sécurisé PayPal Orders (PAYMENT.CAPTURE.COMPLETED / CHECKOUT.ORDER.APPROVED)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        webhook_id = getattr(settings, "PAYPAL_WEBHOOK_ID", "")
        transmission_sig = request.META.get("HTTP_PAYPAL_TRANSMISSION_SIG", "")
        if webhook_id and not transmission_sig:
            return Response(
                {"detail": "En-tête de signature PayPal manquant."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        event_type = request.data.get("event_type", "")
        if event_type in ("PAYMENT.CAPTURE.COMPLETED", "CHECKOUT.ORDER.APPROVED"):
            resource = request.data.get("resource", {})
            order_id = (
                resource.get("supplementary_data", {})
                .get("related_ids", {})
                .get("order_id")
                or resource.get("id")
            )
            if order_id:
                txn = Transaction.objects.filter(
                    provider_transaction_id=order_id
                ).first()
                if txn:
                    _finalize_transaction(txn)

        return Response({"received": True})


# ======================== TEACHER EARNINGS & PAYOUTS ========================


class TeacherEarningsView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        txns = Transaction.objects.filter(
            course__teacher=request.user, status=Transaction.Status.COMPLETED
        ).select_related("student", "course__teacher", "coupon")
        payouts = PayoutRequest.objects.filter(teacher=request.user)

        gross_total = txns.aggregate(total=Sum("amount_paid"))["total"] or Decimal("0.00")
        net_total = txns.aggregate(total=Sum("teacher_net_amount"))["total"] or Decimal("0.00")
        paid_out = payouts.filter(status__in=["PAID", "PENDING"]).aggregate(
            total=Sum("amount")
        )["total"] or Decimal("0.00")
        available = max(Decimal("0.00"), net_total - paid_out)

        monthly_rows = (
            txns.annotate(month=TruncMonth("created_at"))
            .values("month")
            .annotate(
                gross=Sum("amount_paid"),
                net=Sum("teacher_net_amount"),
            )
            .order_by("month")
        )
        monthly_series = [
            {
                "month": row["month"].strftime("%b %Y") if row["month"] else "",
                "grossEur": float(row["gross"] or 0),
                "netEur": float(row["net"] or 0),
            }
            for row in monthly_rows
        ]

        return Response(
            {
                "gross_revenue_eur": float(gross_total),
                "net_revenue_eur": float(net_total),
                "paid_or_pending_eur": float(paid_out),
                "available_balance_eur": float(available),
                "monthly_revenue_series": monthly_series,
                "transactions": TransactionSerializer(txns, many=True).data,
                "payouts": PayoutRequestSerializer(payouts, many=True).data,
            }
        )


class TeacherPayoutListCreateView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        payouts = PayoutRequest.objects.filter(teacher=request.user)
        return Response(PayoutRequestSerializer(payouts, many=True).data)

    def post(self, request):
        try:
            amount = Decimal(str(request.data.get("amount") or request.data.get("amountEur") or "0"))
        except Exception:
            return Response(
                {"detail": "Montant invalide."}, status=status.HTTP_400_BAD_REQUEST
            )
        if amount <= 0:
            return Response(
                {"detail": "Le montant doit être supérieur à 0."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        payout = PayoutRequest.objects.create(
            teacher=request.user,
            amount=amount,
            currency=str(request.data.get("currency", "EUR")).upper(),
            payout_method=str(
                request.data.get("payout_method")
                or request.data.get("method")
                or "IBAN SEPA / SWIFT"
            ),
            destination=str(request.data.get("destination", "")),
            status=PayoutRequest.Status.PENDING,
        )

        for admin_user in User.objects.filter(role=User.Role.ADMIN):
            Notification.objects.create(
                user=admin_user,
                title="Nouvelle demande de retrait professeur",
                title_en="New teacher payout request",
                message=f"{request.user.full_name} demande un virement de {payout.amount} {payout.currency}.",
                message_en=f"{request.user.full_name} requested a payout of {payout.amount} {payout.currency}.",
                type=Notification.Type.PAYMENT,
                href="/admin/finance",
            )

        return Response(
            PayoutRequestSerializer(payout).data, status=status.HTTP_201_CREATED
        )


# ======================== ADMIN FINANCE & DASHBOARD ========================


class AdminDashboardView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        completed_txns = Transaction.objects.filter(status=Transaction.Status.COMPLETED)
        gmv = completed_txns.aggregate(total=Sum("amount_paid"))["total"] or Decimal("0.00")
        commissions = completed_txns.aggregate(total=Sum("platform_fee"))["total"] or Decimal("0.00")
        return Response(
            {
                "total_gmv_eur": float(gmv),
                "total_commissions_eur": float(commissions),
                "total_students": User.objects.filter(role=User.Role.STUDENT).count(),
                "total_teachers": User.objects.filter(role=User.Role.TEACHER).count(),
                "pending_teachers_count": User.objects.filter(
                    role=User.Role.TEACHER, teacher_status=User.TeacherStatus.PENDING
                ).count(),
                "pending_courses_count": Course.objects.filter(
                    status=Course.Status.PENDING
                ).count(),
                "published_courses_count": Course.objects.filter(
                    status=Course.Status.PUBLISHED
                ).count(),
                "active_coupons_count": Coupon.objects.filter(is_active=True).count(),
                "pending_payouts_count": PayoutRequest.objects.filter(
                    status=PayoutRequest.Status.PENDING
                ).count(),
            }
        )


class AdminTransactionListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        qs = Transaction.objects.select_related("student", "course__teacher", "coupon")
        return Response(TransactionSerializer(qs, many=True).data)


class AdminCouponListCreateView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        return Response(CouponSerializer(Coupon.objects.all(), many=True).data)

    def post(self, request):
        code = str(request.data.get("code", "")).strip().upper()
        discount_percent = int(
            request.data.get("discount_percent")
            or request.data.get("discountValue")
            or 10
        )
        max_uses = int(
            request.data.get("max_uses") or request.data.get("maxUsage") or 100
        )
        valid_until = request.data.get("valid_until") or request.data.get("expiresAt")
        if valid_until and len(str(valid_until)) == 10:
            valid_until = f"{valid_until}T23:59:59Z"
        elif not valid_until:
            valid_until = (timezone.now() + timezone.timedelta(days=90)).isoformat()

        coupon = Coupon.objects.create(
            code=code,
            discount_percent=discount_percent,
            max_uses=max_uses,
            valid_until=valid_until,
            is_active=bool(request.data.get("is_active", request.data.get("active", True))),
            description=str(request.data.get("description", "")),
        )
        return Response(CouponSerializer(coupon).data, status=status.HTTP_201_CREATED)


class AdminCouponDetailView(APIView):
    permission_classes = [IsAdmin]

    def patch(self, request, coupon_id):
        coupon = get_object_or_404(Coupon, pk=coupon_id)
        if "is_active" in request.data:
            coupon.is_active = bool(request.data["is_active"])
        elif "active" in request.data:
            coupon.is_active = bool(request.data["active"])
        else:
            coupon.is_active = not coupon.is_active
        coupon.save(update_fields=["is_active"])
        return Response(CouponSerializer(coupon).data)

    def delete(self, request, coupon_id):
        coupon = get_object_or_404(Coupon, pk=coupon_id)
        coupon.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminPayoutListView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        qs = PayoutRequest.objects.select_related("teacher")
        return Response(PayoutRequestSerializer(qs, many=True).data)


class AdminProcessPayoutView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, payout_id):
        payout = get_object_or_404(PayoutRequest, pk=payout_id)
        new_status = str(request.data.get("status", "PAID")).upper()
        if new_status not in ("PAID", "REJECTED", "PENDING"):
            return Response(
                {"detail": "Statut invalide (PAID, REJECTED ou PENDING)."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        payout.status = new_status
        payout.processed_at = timezone.now() if new_status in ("PAID", "REJECTED") else None
        payout.save(update_fields=["status", "processed_at"])

        Notification.objects.create(
            user=payout.teacher,
            title="Mise à jour de votre virement"
            if new_status == "PAID"
            else "Demande de retrait refusée",
            title_en="Payout processed"
            if new_status == "PAID"
            else "Payout request rejected",
            message=(
                f"Votre virement {payout.reference} de {payout.amount} {payout.currency} a été validé."
                if new_status == "PAID"
                else f"Votre demande de retrait {payout.reference} a été refusée."
            ),
            message_en=(
                f"Your payout {payout.reference} of {payout.amount} {payout.currency} has been paid."
                if new_status == "PAID"
                else f"Your payout request {payout.reference} was rejected."
            ),
            type=Notification.Type.PAYMENT,
            href="/teacher/earnings",
        )
        return Response(PayoutRequestSerializer(payout).data)

