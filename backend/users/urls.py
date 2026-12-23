from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AdminModerateTeacherView,
    AdminTeacherListView,
    ChangePasswordView,
    GoogleAuthView,
    LoginView,
    LogoutView,
    MeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    PublicTeacherListView,
    PublicTeacherProfileView,
    RegisterView,
    ResendEmailOtpView,
    VerifyEmailOtpView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/verify-email/", VerifyEmailOtpView.as_view(), name="auth-verify-email"),
    path("auth/resend-otp/", ResendEmailOtpView.as_view(), name="auth-resend-otp"),
    path("auth/google/", GoogleAuthView.as_view(), name="auth-google"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("auth/refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    path("auth/change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("auth/password-reset/", PasswordResetRequestView.as_view(), name="auth-password-reset"),
    path("auth/password-reset/confirm/", PasswordResetConfirmView.as_view(), name="auth-password-reset-confirm"),
    path("teachers/", PublicTeacherListView.as_view(), name="public-teacher-list"),
    path("teachers/<int:teacher_id>/", PublicTeacherProfileView.as_view(), name="public-teacher-profile"),
    path("admin/teachers/", AdminTeacherListView.as_view(), name="admin-teachers"),
    path("admin/teachers/<int:teacher_id>/moderate/", AdminModerateTeacherView.as_view(), name="admin-moderate-teacher"),
]
