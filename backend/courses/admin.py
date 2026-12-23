from django.contrib import admin

from .models import Category, Chapter, Course, Lesson, LiveSession


class ChapterInline(admin.TabularInline):
    model = Chapter
    extra = 1


class LiveSessionInline(admin.TabularInline):
    model = LiveSession
    extra = 0


class LessonInline(admin.TabularInline):
    model = Lesson
    extra = 1


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "name_en", "slug", "icon")
    search_fields = ("name", "name_en", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "teacher",
        "category",
        "level",
        "language",
        "format",
        "price",
        "currency",
        "status",
        "updated_at",
    )
    list_filter = ("status", "level", "language", "format", "category", "is_popular")
    search_fields = ("title", "slug", "description", "teacher__email", "teacher__first_name", "teacher__last_name")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [ChapterInline, LiveSessionInline]


@admin.register(Chapter)
class ChapterAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "order")
    list_filter = ("course",)
    search_fields = ("title", "course__title")
    inlines = [LessonInline]


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "chapter",
        "order",
        "lesson_type",
        "duration_minutes",
        "is_free_preview",
    )
    list_filter = ("lesson_type", "is_free_preview", "chapter__course")
    search_fields = ("title", "description", "chapter__title", "chapter__course__title")


@admin.register(LiveSession)
class LiveSessionAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "platform", "start_datetime", "timezone")
    list_filter = ("platform", "course")
    search_fields = ("title", "course__title", "meeting_url")

