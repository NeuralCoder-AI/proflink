import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from courses.models import Course, Lesson


class Enrollment(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="enrollments"
    )
    progress_percentage = models.PositiveSmallIntegerField(default=0)
    is_completed = models.BooleanField(default=False)
    certificate_code = models.UUIDField(
        null=True, blank=True, unique=True, editable=False
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ("student", "course")
        ordering = ["-enrolled_at"]
        verbose_name = "Inscription"
        verbose_name_plural = "Inscriptions"

    def recalculate_progress(self) -> int:
        total_lessons = Lesson.objects.filter(chapter__course=self.course).count()
        if total_lessons == 0:
            pct = 0
        else:
            done_count = self.lesson_progress.filter(is_completed=True).count()
            pct = min(100, round((done_count / total_lessons) * 100))

        self.progress_percentage = pct
        if pct >= 100 and not self.is_completed:
            self.is_completed = True
            self.completed_at = timezone.now()
            if not self.certificate_code:
                self.certificate_code = uuid.uuid4()
        elif pct < 100 and self.is_completed:
            self.is_completed = False
            self.completed_at = None

        self.save(
            update_fields=[
                "progress_percentage",
                "is_completed",
                "completed_at",
                "certificate_code",
            ]
        )
        return pct

    def __str__(self) -> str:
        return f"{self.student.email} -> {self.course.slug} ({self.progress_percentage}%)"


class LessonProgress(models.Model):
    enrollment = models.ForeignKey(
        Enrollment, on_delete=models.CASCADE, related_name="lesson_progress"
    )
    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="student_progress"
    )
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        unique_together = ("enrollment", "lesson")
        verbose_name = "Progression de leçon"
        verbose_name_plural = "Progressions de leçons"

    def __str__(self) -> str:
        return f"{self.enrollment.student.email} | {self.lesson.title} ({'OK' if self.is_completed else 'TODO'})"


class LessonNote(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_notes",
    )
    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="notes"
    )
    content = models.TextField()
    timestamp_seconds = models.PositiveIntegerField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        verbose_name = "Note personnelle"
        verbose_name_plural = "Notes personnelles"

    def __str__(self) -> str:
        return f"Note de {self.student.email} sur {self.lesson.title}"


class LessonComment(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_comments",
    )
    lesson = models.ForeignKey(
        Lesson, on_delete=models.CASCADE, related_name="comments"
    )
    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="replies",
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "Commentaire de leçon"
        verbose_name_plural = "Commentaires de leçons"

    def __str__(self) -> str:
        return f"{self.user.full_name} sur {self.lesson.title}"


class Review(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="course_reviews",
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="reviews"
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("student", "course")
        ordering = ["-created_at"]
        verbose_name = "Avis cours"
        verbose_name_plural = "Avis cours"

    def __str__(self) -> str:
        return f"{self.course.slug} - {self.rating}/5 par {self.student.full_name}"


class Wishlist(models.Model):
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wishlist_items",
    )
    course = models.ForeignKey(
        Course, on_delete=models.CASCADE, related_name="wishlisted_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("student", "course")
        ordering = ["-created_at"]
        verbose_name = "Favori"
        verbose_name_plural = "Favoris"

    def __str__(self) -> str:
        return f"{self.student.email} ♥ {self.course.slug}"

