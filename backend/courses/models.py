from django.conf import settings
from django.db import models
from django.utils.text import slugify


class Category(models.Model):
    name = models.CharField(max_length=120, unique=True)
    name_en = models.CharField(max_length=120, blank=True, default="")
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    icon = models.CharField(max_length=60, default="BookOpen")
    description = models.TextField(blank=True, default="")
    description_en = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["name"]
        verbose_name = "Catégorie"
        verbose_name_plural = "Catégories"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        if not self.name_en:
            self.name_en = self.name
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Course(models.Model):
    class Level(models.TextChoices):
        BEGINNER = "BEGINNER", "Débutant"
        INTERMEDIATE = "INTERMEDIATE", "Intermédiaire"
        ADVANCED = "ADVANCED", "Avancé"

    class Language(models.TextChoices):
        FR = "FR", "Français"
        EN = "EN", "English"

    class Format(models.TextChoices):
        RECORDED = "RECORDED", "Préenregistré"
        LIVE = "LIVE", "Live"
        HYBRID = "HYBRID", "Hybride"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Brouillon"
        PENDING = "PENDING", "En attente de validation"
        PUBLISHED = "PUBLISHED", "Publié"
        REJECTED = "REJECTED", "Refusé"

    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="courses_taught",
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        related_name="courses",
    )
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=350, blank=True, default="")
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    description = models.TextField()
    thumbnail = models.ImageField(upload_to="thumbnails/", blank=True, null=True)
    thumbnail_gradient = models.CharField(
        max_length=120,
        default="from-navy via-[#0F2356] to-electric",
        blank=True,
    )
    level = models.CharField(
        max_length=20, choices=Level.choices, default=Level.BEGINNER
    )
    language = models.CharField(
        max_length=5, choices=Language.choices, default=Language.FR
    )
    format = models.CharField(
        max_length=16, choices=Format.choices, default=Format.RECORDED
    )
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    original_price = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    currency = models.CharField(max_length=3, default="EUR")
    status = models.CharField(
        max_length=16, choices=Status.choices, default=Status.DRAFT, db_index=True
    )
    rejection_reason = models.TextField(blank=True, default="")
    is_popular = models.BooleanField(default=False)
    is_featured = models.BooleanField(default=False)
    learning_objectives = models.JSONField(default=list, blank=True)
    requirements = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Cours"
        verbose_name_plural = "Cours"

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)[:240] or "cours-proflink"
            candidate = base_slug
            counter = 1
            while Course.objects.filter(slug=candidate).exclude(pk=self.pk).exists():
                candidate = f"{base_slug}-{counter}"
                counter += 1
            self.slug = candidate
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.title} ({self.status})"


class Chapter(models.Model):
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="chapters"
    )
    title = models.CharField(max_length=255)
    order = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Chapitre"
        verbose_name_plural = "Chapitres"

    def __str__(self) -> str:
        return f"{self.course.title} — Ch.{self.order}: {self.title}"


class Lesson(models.Model):
    class LessonType(models.TextChoices):
        VIDEO = "video", "Vidéo"
        PDF = "pdf", "Support PDF"
        LIVE = "live", "Session Live"
        QUIZ = "quiz", "Quiz interactif"

    chapter = models.ForeignKey(
        Chapter, on_delete=models.CASCADE, related_name="lessons"
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    written_content = models.TextField(blank=True, default="")
    order = models.PositiveIntegerField(default=1)
    lesson_type = models.CharField(
        max_length=16, choices=LessonType.choices, default=LessonType.VIDEO
    )
    video_url = models.URLField(max_length=500, blank=True, default="")
    bunny_video_id = models.CharField(max_length=120, blank=True, default="")
    duration_minutes = models.PositiveIntegerField(default=15)
    is_free_preview = models.BooleanField(default=False)
    pdf_file = models.FileField(
        upload_to="lessons_pdfs/", blank=True, null=True
    )
    quiz_questions = models.JSONField(default=list, blank=True)
    passing_score_percent = models.PositiveIntegerField(default=70)

    class Meta:
        ordering = ["order", "id"]
        verbose_name = "Leçon"
        verbose_name_plural = "Leçons"

    def __str__(self) -> str:
        return f"{self.chapter.course.slug} — L{self.order}: {self.title}"


class LiveSession(models.Model):
    class Platform(models.TextChoices):
        ZOOM = "ZOOM", "Zoom"
        GOOGLE_MEET = "GOOGLE_MEET", "Google Meet"

    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="live_sessions"
    )
    title = models.CharField(max_length=255)
    start_datetime = models.DateTimeField()
    duration_minutes = models.PositiveIntegerField(default=60)
    timezone = models.CharField(max_length=80, default="Europe/Paris (UTC+1)")
    meeting_url = models.URLField(max_length=500)
    platform = models.CharField(
        max_length=20, choices=Platform.choices, default=Platform.ZOOM
    )

    class Meta:
        ordering = ["start_datetime"]
        verbose_name = "Session Live"
        verbose_name_plural = "Sessions Live"

    def __str__(self) -> str:
        return f"{self.title} ({self.platform})"

