from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Type(models.TextChoices):
        ENROLLMENT = "enrollment", "Inscription"
        MODERATION = "moderation", "Modération"
        PAYMENT = "payment", "Paiement"
        ACHIEVEMENT = "achievement", "Réussite"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    title = models.CharField(max_length=200)
    title_en = models.CharField(max_length=200, blank=True, default="")
    message = models.TextField()
    message_en = models.TextField(blank=True, default="")
    type = models.CharField(
        max_length=24, choices=Type.choices, default=Type.ENROLLMENT
    )
    href = models.CharField(max_length=255, blank=True, default="/student/dashboard")
    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Notification"
        verbose_name_plural = "Notifications"

    def save(self, *args, **kwargs):
        if not self.title_en:
            self.title_en = self.title
        if not self.message_en:
            self.message_en = self.message
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"[{self.type}] {self.user.email}: {self.title}"

