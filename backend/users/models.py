from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("L'adresse e-mail est obligatoire.")
        email = self.normalize_email(email)
        username = extra_fields.pop("username", None) or email
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", User.Role.ADMIN)
        extra_fields.setdefault("is_verified_teacher", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = "STUDENT", "Élève"
        TEACHER = "TEACHER", "Professeur"
        ADMIN = "ADMIN", "Administrateur"

    class Currency(models.TextChoices):
        EUR = "EUR", "Euro (€)"
        USD = "USD", "US Dollar ($)"
        GBP = "GBP", "British Pound (£)"

    class Language(models.TextChoices):
        FR = "FR", "Français"
        EN = "EN", "English"

    class TeacherStatus(models.TextChoices):
        PENDING = "PENDING", "En attente"
        APPROVED = "APPROVED", "Approuvé"
        REJECTED = "REJECTED", "Refusé"

    email = models.EmailField("Adresse e-mail", unique=True)
    role = models.CharField(
        max_length=16, choices=Role.choices, default=Role.STUDENT, db_index=True
    )
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    bio = models.TextField(blank=True, default="")
    specialty = models.CharField(max_length=200, blank=True, default="")
    specialties = models.JSONField(default=list, blank=True)
    country = models.CharField(max_length=100, blank=True, default="France")
    city = models.CharField(max_length=120, blank=True, default="")
    phone_number = models.CharField(max_length=40, blank=True, default="")
    learning_goal = models.CharField(max_length=160, blank=True, default="")
    years_experience = models.PositiveSmallIntegerField(default=0)
    timezone = models.CharField(
        max_length=80, blank=True, default="Europe/Paris (UTC+1)"
    )
    hourly_rate_eur = models.DecimalField(
        max_digits=8, decimal_places=2, default=80.00
    )
    portfolio_url = models.URLField(blank=True, default="")
    google_id = models.CharField(max_length=128, blank=True, default="", db_index=True)
    avatar_url = models.URLField(max_length=500, blank=True, default="")
    is_email_verified = models.BooleanField(default=True)
    profile_completed = models.BooleanField(default=True)
    is_verified_teacher = models.BooleanField(default=False)
    teacher_status = models.CharField(
        max_length=16,
        choices=TeacherStatus.choices,
        default=TeacherStatus.PENDING,
    )
    rejection_reason = models.TextField(blank=True, default="")
    preferred_currency = models.CharField(
        max_length=3, choices=Currency.choices, default=Currency.EUR
    )
    preferred_language = models.CharField(
        max_length=2, choices=Language.choices, default=Language.FR
    )
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["first_name", "last_name"]

    objects = UserManager()

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Utilisateur"
        verbose_name_plural = "Utilisateurs"

    @property
    def full_name(self) -> str:
        name = f"{self.first_name} {self.last_name}".strip()
        return name or self.email.split("@")[0]

    @property
    def initials(self) -> str:
        parts = [p for p in self.full_name.split() if p]
        if len(parts) >= 2:
            return f"{parts[0][0]}{parts[1][0]}".upper()
        return self.full_name[:2].upper() or "PL"

    def save(self, *args, **kwargs):
        if not self.username:
            self.username = self.email
        if self.role == self.Role.TEACHER and self.is_verified_teacher:
            self.teacher_status = self.TeacherStatus.APPROVED
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name} ({self.email} - {self.role})"


class EmailVerificationCode(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="verification_codes"
    )
    code = models.CharField(max_length=6)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Code de vérification e-mail"
        verbose_name_plural = "Codes de vérification e-mail"

    def __str__(self) -> str:
        return f"OTP {self.code} pour {self.user.email} (used={self.is_used})"

