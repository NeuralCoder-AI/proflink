from rest_framework import serializers

from courses.serializers import CourseListSerializer
from .models import (
    Enrollment,
    LessonComment,
    LessonNote,
    Review,
    Wishlist,
)


class LessonCommentSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    lessonId = serializers.SerializerMethodField()
    authorId = serializers.SerializerMethodField()
    authorName = serializers.SerializerMethodField()
    authorRole = serializers.SerializerMethodField()
    authorInitials = serializers.SerializerMethodField()
    parentId = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = LessonComment
        fields = [
            "id",
            "lessonId",
            "parentId",
            "authorId",
            "authorName",
            "authorRole",
            "authorInitials",
            "content",
            "createdAt",
        ]

    def get_id(self, obj: LessonComment) -> str:
        return str(obj.id)

    def get_lessonId(self, obj: LessonComment) -> str:
        return str(obj.lesson_id)

    def get_authorId(self, obj: LessonComment) -> str:
        return str(obj.user_id)

    def get_authorName(self, obj: LessonComment) -> str:
        return obj.user.full_name

    def get_authorRole(self, obj: LessonComment) -> str:
        return obj.user.role.lower()

    def get_authorInitials(self, obj: LessonComment) -> str:
        return obj.user.initials

    def get_parentId(self, obj: LessonComment):
        return str(obj.parent_id) if obj.parent_id else None

    def get_createdAt(self, obj: LessonComment) -> str:
        return obj.created_at.strftime("%Y-%m-%d %H:%M")


class LessonNoteSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    courseSlug = serializers.CharField(
        source="lesson.chapter.course.slug", read_only=True
    )
    lessonId = serializers.SerializerMethodField()
    lessonTitle = serializers.CharField(source="lesson.title", read_only=True)
    timestampSeconds = serializers.IntegerField(
        source="timestamp_seconds", required=False, allow_null=True
    )
    updatedAt = serializers.SerializerMethodField()

    class Meta:
        model = LessonNote
        fields = [
            "id",
            "courseSlug",
            "lessonId",
            "lessonTitle",
            "content",
            "timestampSeconds",
            "updatedAt",
        ]

    def get_id(self, obj: LessonNote) -> str:
        return str(obj.id)

    def get_lessonId(self, obj: LessonNote) -> str:
        return str(obj.lesson_id)

    def get_updatedAt(self, obj: LessonNote) -> str:
        return obj.updated_at.strftime("%Y-%m-%d %H:%M")


class ReviewSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    courseSlug = serializers.CharField(source="course.slug", read_only=True)
    authorId = serializers.SerializerMethodField()
    authorName = serializers.SerializerMethodField()
    authorInitials = serializers.SerializerMethodField()
    authorCountry = serializers.CharField(source="student.country", read_only=True)
    createdAt = serializers.SerializerMethodField()
    verified = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "courseSlug",
            "authorId",
            "authorName",
            "authorInitials",
            "authorCountry",
            "rating",
            "comment",
            "createdAt",
            "verified",
        ]

    def get_id(self, obj: Review) -> str:
        return str(obj.id)

    def get_authorId(self, obj: Review) -> str:
        return str(obj.student_id)

    def get_authorName(self, obj: Review) -> str:
        return obj.student.full_name

    def get_authorInitials(self, obj: Review) -> str:
        return obj.student.initials

    def get_createdAt(self, obj: Review) -> str:
        return obj.created_at.strftime("%Y-%m-%d")

    def get_verified(self, obj: Review) -> bool:
        return True


class EnrollmentSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    courseSlug = serializers.CharField(source="course.slug", read_only=True)
    courseTitle = serializers.CharField(source="course.title", read_only=True)
    enrolledAt = serializers.SerializerMethodField()
    completedAt = serializers.SerializerMethodField()
    progressPercentage = serializers.IntegerField(
        source="progress_percentage", read_only=True
    )
    isCompleted = serializers.BooleanField(source="is_completed", read_only=True)
    certificateCode = serializers.SerializerMethodField()
    completedLessonIds = serializers.SerializerMethodField()

    class Meta:
        model = Enrollment
        fields = [
            "id",
            "courseSlug",
            "courseTitle",
            "enrolledAt",
            "completedAt",
            "progressPercentage",
            "isCompleted",
            "certificateCode",
            "completedLessonIds",
        ]

    def get_id(self, obj: Enrollment) -> str:
        return str(obj.id)

    def get_enrolledAt(self, obj: Enrollment) -> str:
        return obj.enrolled_at.strftime("%Y-%m-%d")

    def get_completedAt(self, obj: Enrollment):
        return obj.completed_at.strftime("%Y-%m-%d") if obj.completed_at else None

    def get_certificateCode(self, obj: Enrollment):
        return str(obj.certificate_code) if obj.certificate_code else None

    def get_completedLessonIds(self, obj: Enrollment):
        return [
            str(lid)
            for lid in obj.lesson_progress.filter(is_completed=True).values_list(
                "lesson_id", flat=True
            )
        ]


class WishlistSerializer(serializers.ModelSerializer):
    courseSlug = serializers.CharField(source="course.slug", read_only=True)
    course = CourseListSerializer(read_only=True)

    class Meta:
        model = Wishlist
        fields = ["id", "courseSlug", "course", "created_at"]

