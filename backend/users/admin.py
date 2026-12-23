from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import EmailVerificationCode, User


@admin.register(EmailVerificationCode)
class EmailVerificationCodeAdmin(admin.ModelAdmin):
    list_display = ("user", "code", "is_used", "attempts", "expires_at", "created_at")
    list_filter = ("is_used",)
    search_fields = ("user__email", "code")


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = (
        "email",
        "first_name",
        "last_name",
        "role",
        "is_verified_teacher",
        "teacher_status",
        "preferred_currency",
        "preferred_language",
        "created_at",
    )
    list_filter = (
        "role",
        "is_verified_teacher",
        "teacher_status",
        "preferred_currency",
        "preferred_language",
        "is_active",
    )
    search_fields = ("email", "first_name", "last_name", "specialty", "country")
    ordering = ("-created_at",)

    fieldsets = BaseUserAdmin.fieldsets + (
        (
            "Profil Proflink",
            {
                "fields": (
                    "role",
                    "avatar",
                    "bio",
                    "specialty",
                    "specialties",
                    "country",
                    "timezone",
                    "hourly_rate_eur",
                    "portfolio_url",
                    "is_verified_teacher",
                    "teacher_status",
                    "rejection_reason",
                    "preferred_currency",
                    "preferred_language",
                )
            },
        ),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "first_name",
                    "last_name",
                    "role",
                    "password1",
                    "password2",
                ),
            },
        ),
    )

