from django.conf import settings
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from notifications.models import Notification
from .models import User
from .permissions import IsAdmin
from .serializers import (
    ChangePasswordSerializer,
    LoginSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserPublicSerializer,
)
from .throttles import AuthBurstThrottle


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [AuthBurstThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        if user.role == User.Role.TEACHER:
            for admin_user in User.objects.filter(role=User.Role.ADMIN):
                Notification.objects.create(
                    user=admin_user,
                    title="Nouvelle candidature professeur",
                    title_en="New teacher application",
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
            status=status.HTTP_201_CREATED,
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

        # Toujours répondre 200 pour éviter l'énumération d'emails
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
