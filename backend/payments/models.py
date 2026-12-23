import uuid
from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from courses.models import Course


class Coupon(models.Model):
    code = models.CharField(max_length=40, unique=True)
    discount_percent = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(100)]
    )
    valid_until = models.DateTimeField()
    max_uses = models.PositiveIntegerField(default=100)
    used_count = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    description = models.CharField(max_length=255, blank=True, default="")

    class Meta:
        ordering = ["-id"]
        verbose_name = "Code Promo"
        verbose_name_plural = "Codes Promo"

    def save(self, *args, **kwargs):
        self.code = self.code.strip().upper()
        super().save(*args, **kwargs)

    @property
    def is_valid_now(self) -> bool:
        return (
            self.is_active
            and self.used_count < self.max_uses
            and self.valid_until >= timezone.now()
        )

    def __str__(self) -> str:
        return f"{self.code} (-{self.discount_percent}%)"


class Transaction(models.Model):
    class Provider(models.TextChoices):
        STRIPE = "STRIPE", "Stripe (Carte, Apple Pay, Google Pay)"
        PAYPAL = "PAYPAL", "PayPal International"

    class Status(models.TextChoices):
        PENDING = "PENDING", "En attente"
        COMPLETED = "COMPLETED", "Complétée"
        FAILED = "FAILED", "Échouée"
        REFUNDED = "REFUNDED", "Remboursée"

    reference = models.CharField(max_length=40, unique=True, blank=True)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="transactions",
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="transactions"
    )
    coupon = models.ForeignKey(
        Coupon,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="transactions",
    )
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="EUR")
    platform_fee = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00")
    )
    teacher_net_amount = models.DecimalField(
        max_digits=10, decimal_places=2, default=Decimal("0.00")
    )
    payment_provider = models.CharField(
        max_length=16, choices=Provider.choices, default=Provider.STRIPE
    )
    provider_transaction_id = models.CharField(
        max_length=140, blank=True, default=""
    )
    company_name = models.CharField(max_length=180, blank=True, default="")
    vat_number = models.CharField(max_length=80, blank=True, default="")
    has_order_bump = models.BooleanField(default=False)
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Transaction"
        verbose_name_plural = "Transactions"

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f"PRF-{timezone.now().year}-{uuid.uuid4().hex[:6].upper()}"
        rate = Decimal(str(getattr(settings, "PLATFORM_COMMISSION_RATE", 0.15)))
        if self.amount_paid is not None and self.platform_fee == Decimal("0.00") and self.teacher_net_amount == Decimal("0.00"):
            self.platform_fee = (self.amount_paid * rate).quantize(Decimal("0.01"))
            self.teacher_net_amount = (self.amount_paid - self.platform_fee).quantize(Decimal("0.01"))
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference} | {self.student.email} | {self.amount_paid} {self.currency} ({self.status})"


class PayoutRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "En cours"
        PAID = "PAID", "Payé"
        REJECTED = "REJECTED", "Refusé"

    reference = models.CharField(max_length=40, unique=True, blank=True)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payout_requests",
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="EUR")
    payout_method = models.CharField(max_length=120, default="IBAN SEPA / SWIFT")
    destination = models.CharField(max_length=255, blank=True, default="")
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    requested_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-requested_at"]
        verbose_name = "Demande de retrait"
        verbose_name_plural = "Demandes de retrait"

    def save(self, *args, **kwargs):
        if not self.reference:
            self.reference = f"PAY-{timezone.now().year}-{uuid.uuid4().hex[:5].upper()}"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference} | {self.teacher.full_name} | {self.amount} {self.currency} ({self.status})"

