from django.contrib.auth import authenticate
from django.db.models import Avg, Count
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User
from .validators import validate_image_upload


class UserPublicSerializer(serializers.ModelSerializer):
    """Sérialiseur compatible avec l'interface TypeScript `User` du frontend."""

    id = serializers.SerializerMethodField()
    name = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()
    initials = serializers.ReadOnlyField()
    title = serializers.CharField(source="specialty", read_only=True)
    phoneNumber = serializers.CharField(source="phone_number", read_only=True)
    learningGoal = serializers.CharField(source="learning_goal", read_only=True)
    yearsExperience = serializers.IntegerField(source="years_experience", read_only=True)
    hourlyRateEur = serializers.SerializerMethodField()
    teacherStatus = serializers.SerializerMethodField()
    rejectionReason = serializers.CharField(source="rejection_reason", read_only=True)
    portfolioUrl = serializers.CharField(source="portfolio_url", read_only=True)
    joinedAt = serializers.SerializerMethodField()
    preferredCurrency = serializers.CharField(source="preferred_currency", read_only=True)
    preferredLanguage = serializers.CharField(source="preferred_language", read_only=True)
    isVerifiedTeacher = serializers.BooleanField(source="is_verified_teacher", read_only=True)
    isEmailVerified = serializers.BooleanField(source="is_email_verified", read_only=True)
    profileCompleted = serializers.BooleanField(source="profile_completed", read_only=True)
    rating = serializers.SerializerMethodField()
    studentsCount = serializers.SerializerMethodField()
    coursesCount = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "first_name",
            "last_name",
            "email",
            "role",
            "avatar",
            "initials",
            "title",
            "specialty",
            "bio",
            "country",
            "city",
            "phoneNumber",
            "learningGoal",
            "yearsExperience",
            "timezone",
            "rating",
            "studentsCount",
            "coursesCount",
            "hourlyRateEur",
            "specialties",
            "isVerifiedTeacher",
            "isEmailVerified",
            "profileCompleted",
            "teacherStatus",
            "rejectionReason",
            "portfolioUrl",
            "preferredCurrency",
            "preferredLanguage",
            "joinedAt",
        ]

    def get_id(self, obj: User) -> str:
        return str(obj.id)

    def get_name(self, obj: User) -> str:
        return obj.full_name

    def get_role(self, obj: User) -> str:
        return obj.role.lower()

    def get_avatar(self, obj: User) -> str:
        if obj.avatar:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url
        return obj.avatar_url or ""

    def get_hourlyRateEur(self, obj: User) -> float:
        return float(obj.hourly_rate_eur or 0)

    def get_teacherStatus(self, obj: User):
        if obj.role != User.Role.TEACHER:
            return None
        return obj.teacher_status.lower()

    def get_joinedAt(self, obj: User) -> str:
        return obj.created_at.strftime("%Y-%m-%d")

    def get_rating(self, obj: User) -> float:
        if obj.role != User.Role.TEACHER:
            return 0.0
        agg = obj.courses_taught.aggregate(avg=Avg("reviews__rating"))
        return round(float(agg["avg"] or 4.9), 1)

    def get_studentsCount(self, obj: User) -> int:
        if obj.role != User.Role.TEACHER:
            return 0
        agg = obj.courses_taught.aggregate(total=Count("enrollments", distinct=True))
        return int(agg["total"] or 0)

    def get_coursesCount(self, obj: User) -> int:
        if obj.role != User.Role.TEACHER:
            return 0
        return obj.courses_taught.filter(status="PUBLISHED").count()


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(required=False, allow_blank=True, default="")
    last_name = serializers.CharField(required=False, allow_blank=True, default="")
    name = serializers.CharField(required=False, allow_blank=True, default="")
    role = serializers.ChoiceField(
        choices=["STUDENT", "TEACHER", "student", "teacher"], default="STUDENT"
    )
    country = serializers.CharField(required=False, default="France")
    city = serializers.CharField(required=False, allow_blank=True, default="")
    phone_number = serializers.CharField(required=False, allow_blank=True, default="")
    learning_goal = serializers.CharField(required=False, allow_blank=True, default="")
    specialty = serializers.CharField(required=False, allow_blank=True, default="")
    years_experience = serializers.IntegerField(required=False, min_value=0, max_value=60, default=0)
    portfolio_url = serializers.URLField(required=False, allow_blank=True, default="")
    bio = serializers.CharField(required=False, allow_blank=True, default="")
    preferred_currency = serializers.ChoiceField(
        choices=["EUR", "USD", "GBP"], required=False, default="EUR"
    )
    preferred_language = serializers.ChoiceField(
        choices=["FR", "EN"], required=False, default="FR"
    )

    def validate_email(self, value: str) -> str:
        email = value.strip().lower()
        existing = User.objects.filter(email__iexact=email).first()
        if existing and existing.is_email_verified:
            raise serializers.ValidationError("Un compte vérifié existe déjà avec cet e-mail.")
        return email

    def create(self, validated_data):
        full_name = validated_data.pop("name", "").strip()
        first_name = validated_data.pop("first_name", "").strip()
        last_name = validated_data.pop("last_name", "").strip()
        if full_name and not first_name:
            parts = full_name.split(" ", 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ""

        role_upper = validated_data.pop("role", "STUDENT").upper()
        password = validated_data.pop("password")
        email = validated_data["email"]

        # Si un compte non vérifié existe déjà avec cet e-mail, on le met à jour proprement
        existing = User.objects.filter(email__iexact=email, is_email_verified=False).first()
        if existing:
            existing.first_name = first_name or existing.first_name
            existing.last_name = last_name
            existing.role = role_upper
            existing.country = validated_data.get("country", "France")
            existing.city = validated_data.get("city", "")
            existing.phone_number = validated_data.get("phone_number", "")
            existing.learning_goal = validated_data.get("learning_goal", "")
            existing.specialty = validated_data.get("specialty", "")
            existing.years_experience = validated_data.get("years_experience", 0)
            existing.portfolio_url = validated_data.get("portfolio_url", "")
            existing.bio = validated_data.get("bio", "")
            existing.preferred_currency = validated_data.get("preferred_currency", "EUR")
            existing.preferred_language = validated_data.get("preferred_language", "FR")
            existing.profile_completed = True
            existing.set_password(password)
            existing.save()
            return existing

        user = User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name or "Utilisateur",
            last_name=last_name,
            role=role_upper,
            country=validated_data.get("country", "France"),
            city=validated_data.get("city", ""),
            phone_number=validated_data.get("phone_number", ""),
            learning_goal=validated_data.get("learning_goal", ""),
            specialty=validated_data.get("specialty", ""),
            years_experience=validated_data.get("years_experience", 0),
            portfolio_url=validated_data.get("portfolio_url", ""),
            bio=validated_data.get("bio", ""),
            preferred_currency=validated_data.get("preferred_currency", "EUR"),
            preferred_language=validated_data.get("preferred_language", "FR"),
            is_verified_teacher=False,
            is_email_verified=False,
            profile_completed=True,
            teacher_status=User.TeacherStatus.PENDING,
        )
        return user


class VerifyEmailOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    code = serializers.CharField(min_length=6, max_length=6)


class ResendEmailOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()


class GoogleAuthSerializer(serializers.Serializer):
    credential = serializers.CharField()
    role = serializers.ChoiceField(
        choices=["STUDENT", "TEACHER", "student", "teacher"],
        required=False,
        default="STUDENT",
    )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs.get("email", "").strip().lower()
        password = attrs.get("password", "")
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError(
                {"detail": "Identifiants invalides. Vérifiez votre e-mail et mot de passe."}
            )
        if not user.is_active:
            raise serializers.ValidationError({"detail": "Ce compte est désactivé."})
        if not user.is_email_verified:
            raise serializers.ValidationError(
                {
                    "detail": "Votre adresse e-mail n'est pas encore vérifiée. Saisissez le code à 6 chiffres envoyé par e-mail.",
                    "code": "email_not_verified",
                    "email": user.email,
                }
            )
        refresh = RefreshToken.for_user(user)
        return {
            "user": user,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }


class ProfileUpdateSerializer(serializers.ModelSerializer):
    name = serializers.CharField(required=False, write_only=True)
    title = serializers.CharField(source="specialty", required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "name",
            "first_name",
            "last_name",
            "role",
            "avatar",
            "bio",
            "specialty",
            "title",
            "specialties",
            "country",
            "city",
            "phone_number",
            "learning_goal",
            "years_experience",
            "timezone",
            "hourly_rate_eur",
            "portfolio_url",
            "preferred_currency",
            "preferred_language",
            "profile_completed",
        ]

    def validate_role(self, value):
        upper = str(value).upper()
        if upper not in ("STUDENT", "TEACHER"):
            raise serializers.ValidationError("Rôle autorisé : STUDENT ou TEACHER.")
        return upper

    def validate_avatar(self, value):
        return validate_image_upload(value, max_mb=2)

    def update(self, instance, validated_data):
        full_name = validated_data.pop("name", None)
        if full_name is not None and full_name.strip():
            parts = full_name.strip().split(" ", 1)
            instance.first_name = parts[0]
            instance.last_name = parts[1] if len(parts) > 1 else ""
        return super().update(instance, validated_data)


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_old_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Le mot de passe actuel est incorrect.")
        return value


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
