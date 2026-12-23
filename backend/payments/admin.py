from django.contrib import admin

from .models import Coupon, PayoutRequest, Transaction


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = (
        "code",
        "discount_percent",
        "used_count",
        "max_uses",
        "valid_until",
        "is_active",
    )
    list_filter = ("is_active",)
    search_fields = ("code", "description")


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "student",
        "course",
        "amount_paid",
        "currency",
        "platform_fee",
        "teacher_net_amount",
        "payment_provider",
        "status",
        "created_at",
    )
    list_filter = ("payment_provider", "status", "currency")
    search_fields = (
        "reference",
        "student__email",
        "course__title",
        "provider_transaction_id",
    )


@admin.register(PayoutRequest)
class PayoutRequestAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "teacher",
        "amount",
        "currency",
        "payout_method",
        "status",
        "requested_at",
        "processed_at",
    )
    list_filter = ("status", "currency", "payout_method")
    search_fields = ("reference", "teacher__email", "destination")

