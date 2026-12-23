from django.contrib import admin

from .models import (
    Enrollment,
    LessonComment,
    LessonNote,
    LessonProgress,
    Review,
    Wishlist,
)


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = (
        "student",
        "course",
        "progress_percentage",
        "is_completed",
        "certificate_code",
        "enrolled_at",
    )
    list_filter = ("is_completed", "course")
    search_fields = ("student__email", "course__title", "certificate_code")
    readonly_fields = ("certificate_code", "enrolled_at")


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ("enrollment", "lesson", "is_completed", "completed_at")
    list_filter = ("is_completed",)
    search_fields = ("enrollment__student__email", "lesson__title")


@admin.register(LessonNote)
class LessonNoteAdmin(admin.ModelAdmin):
    list_display = ("student", "lesson", "timestamp_seconds", "updated_at")
    search_fields = ("student__email", "lesson__title", "content")


@admin.register(LessonComment)
class LessonCommentAdmin(admin.ModelAdmin):
    list_display = ("user", "lesson", "parent", "created_at")
    list_filter = ("created_at",)
    search_fields = ("user__email", "lesson__title", "content")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("course", "student", "rating", "created_at")
    list_filter = ("rating", "course")
    search_fields = ("course__title", "student__email", "comment")


@admin.register(Wishlist)
class WishlistAdmin(admin.ModelAdmin):
    list_display = ("student", "course", "created_at")
    search_fields = ("student__email", "course__title")

