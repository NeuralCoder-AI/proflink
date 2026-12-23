import secrets
from datetime import timedelta

import requests
from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from notifications.models import Notification
from .models import EmailVerificationCode, User
from .permissions import IsAdmin
from .serializers import (
    ChangePasswordSerializer,
    GoogleAuthSerializer,
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ResendEmailOtpSerializer,
    UserPublicSerializer,
    VerifyEmailOtpSerializer,
)
from .throttles import AuthBurstThrottle


def _issue_and_send_otp(user: User) -> EmailVerificationCode:
    """Invalide les anciens codes, génère un code OTP 6 chiffres (15 min) et l'envoie par e-mail."""
    EmailVerificationCode.objects.filter(user=user, is_used=False).update(is_used=True)
    code = f"{secrets.randbelow(1000000):06d}"
    otp = EmailVerificationCode.objects.create(
        user=user,
        code=code,
        expires_at=timezone.now() + timedelta(minutes=15),
    )
    send_mail(
        subject=f"Proflink — Votre code de vérification : {code}",
        message=(
            f"Bonjour {user.full_name},\n\n"
            f"Merci de rejoindre Proflink ! Voici votre code de vérification à 6 chiffres :\n\n"
            f"    {code}\n\n"
            f"Ce code est valable pendant 15 minutes.\n"
            f"Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer cet e-mail."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=True,
    )
    return otp


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        otp = _issue_and_send_otp(user)

        payload = {
            "requiresVerification": True,
            "email": user.email,
            "detail": (
                f"Un code de vérification à 6 chiffres vient d'être envoyé à {user.email}."
            ),
        }
        # En mode DEBUG local uniquement (backend console), facilite les tests rapides
        if settings.DEBUG:
            payload["devOtpPreview"] = otp.code

        return Response(payload, status=status.HTTP_201_CREATED)


class VerifyEmailOtpView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = VerifyEmailOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()
        code = serializer.validated_data["code"].strip()

        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response(
                {"detail": "Aucun compte trouvé pour cette adresse e-mail."},
                status=status.HTTP_404_NOT_FOUND,
            )

        otp = (
            EmailVerificationCode.objects.filter(user=user, is_used=False)
            .order_by("-created_at")
            .first()
        )
        if not otp:
            return Response(
                {"detail": "Aucun code actif. Veuillez demander un nouveau code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp.expires_at < timezone.now():
            otp.is_used = True
            otp.save(update_fields=["is_used"])
            return Response(
                {"detail": "Ce code a expiré. Cliquez sur « Renvoyer le code »."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if otp.attempts >= 5:
            otp.is_used = True
            otp.save(update_fields=["is_used"])
            return Response(
                {"detail": "Trop de tentatives incorrectes. Demandez un nouveau code."},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        if otp.code != code:
            otp.attempts += 1
            otp.save(update_fields=["attempts"])
            remaining = max(0, 5 - otp.attempts)
            return Response(
                {
                    "detail": f"Code incorrect. Il vous reste {remaining} tentative(s)."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp.is_used = True
        otp.save(update_fields=["is_used"])
        user.is_email_verified = True
        user.save(update_fields=["is_email_verified"])

        if user.role == User.Role.TEACHER:
            for admin_user in User.objects.filter(role=User.Role.ADMIN):
                Notification.objects.create(
                    user=admin_user,
                    title="Nouvelle candidature professeur vérifiée",
                    title_en="New verified teacher application",
                    message=f"{user.full_name} ({user.country}) demande la validation de son profil professeur.",
                    message_en=f"{user.full_name} ({user.country}) requested teacher approval.",
                    type=Notification.Type.MODERATION,
                    href="/admin/moderation?tab=teachers",
                )

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserPublicSerializer(user, context={"request": request}).data,
            },
            status=status.HTTP_200_OK,
        )


class ResendEmailOtpView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = ResendEmailOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()
        user = User.objects.filter(email__iexact=email).first()
        if not user:
            return Response(
                {"detail": "Aucun compte associé à cette adresse e-mail."},
                status=status.HTTP_404_NOT_FOUND,
            )
        if user.is_email_verified:
            return Response(
                {"detail": "Cette adresse e-mail est déjà vérifiée. Connectez-vous."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        otp = _issue_and_send_otp(user)
        payload = {
            "detail": f"Un nouveau code à 6 chiffres a été envoyé à {user.email}."
        }
        if settings.DEBUG:
            payload["devOtpPreview"] = otp.code
        return Response(payload, status=status.HTTP_200_OK)


class GoogleAuthView(APIView):
    """Authentification / Inscription rapide via Google Identity Services (ID Token)."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        id_token = serializer.validated_data["credential"]
        requested_role = serializer.validated_data.get("role", "STUDENT").upper()

        try:
            verify_res = requests.get(
                "https://oauth2.googleapis.com/tokeninfo",
                params={"id_token": id_token},
                timeout=10,
            )
        except Exception:
            return Response(
                {"detail": "Impossible de contacter Google pour vérifier le jeton."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        if verify_res.status_code != 200:
            return Response(
                {"detail": "Jeton Google invalide ou expiré."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        info = verify_res.json()
        expected_client_id = getattr(settings, "GOOGLE_CLIENT_ID", "").strip()
        if expected_client_id and info.get("aud") != expected_client_id:
            return Response(
                {"detail": "Jeton Google non destiné à cette application."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        email = str(info.get("email", "")).strip().lower()
        if not email or str(info.get("email_verified", "")).lower() != "true":
            return Response(
                {"detail": "Votre compte Google doit posséder une adresse e-mail vérifiée."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        google_sub = str(info.get("sub", ""))
        given_name = str(info.get("given_name") or info.get("name") or "Utilisateur").strip()
        family_name = str(info.get("family_name") or "").strip()
        picture = str(info.get("picture") or "")

        user = User.objects.filter(email__iexact=email).first()
        is_new_user = False

        if not user:
            is_new_user = True
            user = User.objects.create_user(
                email=email,
                password=secrets.token_urlsafe(32),
                first_name=given_name,
                last_name=family_name,
                role=requested_role,
                google_id=google_sub,
                avatar_url=picture,
                is_email_verified=True,
                profile_completed=False,
                teacher_status=User.TeacherStatus.PENDING,
            )
        else:
            changed = []
            if not user.google_id and google_sub:
                user.google_id = google_sub
                changed.append("google_id")
            if not user.avatar_url and picture:
                user.avatar_url = picture
                changed.append("avatar_url")
            if not user.is_email_verified:
                user.is_email_verified = True
                changed.append("is_email_verified")
            if changed:
                user.save(update_fields=changed)

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": UserPublicSerializer(user, context={"request": request}).data,
                "isNewUser": is_new_user,
                "needsProfileCompletion": not user.profile_completed,
            },
            status=status.HTTP_200_OK,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        return Response(
            {
                "access": data["access"],
                "refresh": data["refresh"],
                "user": UserPublicSerializer(
                    data["user"], context={"request": request}
                ).data,
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """Révoque (blacklist) le refresh token lors de la déconnexion."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if not refresh_token:
            return Response(
                {"detail": "Déconnexion effectuée (aucun refresh token fourni)."},
                status=status.HTTP_200_OK,
            )
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except TokenError:
            return Response(
                {"detail": "Token déjà expiré ou révoqué."},
                status=status.HTTP_200_OK,
            )
        return Response(
            {"detail": "Session révoquée avec succès."},
            status=status.HTTP_200_OK,
        )


class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].strip().lower()
        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            reset_url = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}"
            send_mail(
                subject="Proflink — Réinitialisation de votre mot de passe",
                message=(
                    f"Bonjour {user.full_name},\n\n"
                    f"Vous avez demandé la réinitialisation de votre mot de passe Proflink.\n"
                    f"Cliquez sur ce lien pour choisir un nouveau mot de passe :\n\n"
                    f"{reset_url}\n\n"
                    f"Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail."
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )

        return Response(
            {
                "detail": (
                    "Si un compte correspond à cette adresse, un lien de "
                    "réinitialisation vient d'être envoyé."
                )
            }
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uid_b64 = serializer.validated_data["uid"]
        token = serializer.validated_data["token"]
        new_password = serializer.validated_data["new_password"]

        try:
            uid = force_str(urlsafe_base64_decode(uid_b64))
            user = User.objects.get(pk=uid, is_active=True)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response(
                {"detail": "Lien de réinitialisation invalide."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"detail": "Ce lien de réinitialisation a expiré ou a déjà été utilisé."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])
        return Response(
            {"detail": "Mot de passe réinitialisé avec succès. Vous pouvez vous connecter."}
        )


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def get(self, request):
        return Response(
            UserPublicSerializer(request.user, context={"request": request}).data
        )

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            UserPublicSerializer(request.user, context={"request": request}).data
        )


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()
        return Response({"detail": "Mot de passe mis à jour avec succès."})


class PublicTeacherListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = UserPublicSerializer

    def get_queryset(self):
        return User.objects.filter(
            role=User.Role.TEACHER, is_verified_teacher=True
        ).prefetch_related("courses_taught__reviews", "courses_taught__enrollments")


class PublicTeacherProfileView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, teacher_id):
        from courses.models import Course
        from courses.serializers import CourseListSerializer

        teacher = get_object_or_404(User, pk=teacher_id, role=User.Role.TEACHER)
        courses = (
            Course.objects.filter(teacher=teacher, status=Course.Status.PUBLISHED)
            .select_related("category", "teacher")
            .prefetch_related(
                "chapters__lessons__comments__user",
                "live_sessions",
                "reviews__student",
                "enrollments",
            )
        )

        return Response(
            {
                "teacher": UserPublicSerializer(
                    teacher, context={"request": request}
                ).data,
                "courses": CourseListSerializer(
                    courses, many=True, context={"request": request}
                ).data,
            }
        )


class AdminTeacherListView(generics.ListAPIView):
    permission_classes = [IsAdmin]
    serializer_class = UserPublicSerializer

    def get_queryset(self):
        qs = User.objects.filter(role=User.Role.TEACHER).prefetch_related(
            "courses_taught__reviews", "courses_taught__enrollments"
        )
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(teacher_status=status_param.upper())
        return qs


class AdminModerateTeacherView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, teacher_id):
        teacher = get_object_or_404(User, pk=teacher_id, role=User.Role.TEACHER)
        action = str(request.data.get("status", "")).upper()
        reason = str(
            request.data.get("rejection_reason") or request.data.get("reason") or ""
        )

        if action not in ("APPROVED", "REJECTED", "PENDING"):
            return Response(
                {"detail": "Statut invalide. Utilisez APPROVED, REJECTED ou PENDING."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        teacher.teacher_status = action
        teacher.is_verified_teacher = action == "APPROVED"
        teacher.rejection_reason = reason if action == "REJECTED" else ""
        teacher.save()

        Notification.objects.create(
            user=teacher,
            title="Statut de votre profil professeur mis à jour",
            title_en="Teacher profile status updated",
            message=(
                "Félicitations ! Votre profil professeur a été approuvé."
                if action == "APPROVED"
                else f"Votre candidature professeur nécessite des ajustements : {reason or 'voir détails.'}"
            ),
            message_en=(
                "Congratulations! Your teacher profile has been approved."
                if action == "APPROVED"
                else f"Your teacher application requires updates: {reason or 'see details.'}"
            ),
            type=Notification.Type.MODERATION,
            href="/teacher/dashboard",
        )

        return Response(
            UserPublicSerializer(teacher, context={"request": request}).data
        )
