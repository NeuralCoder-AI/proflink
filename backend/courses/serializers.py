from decimal import Decimal
from django.db.models import Avg
from rest_framework import serializers

from users.serializers import UserPublicSerializer
from users.validators import validate_image_upload, validate_pdf_upload
from .bunny import build_signed_embed_url
from .models import Category, Chapter, Course, Lesson, LiveSession

LEVEL_TO_FRONT = {
    Course.Level.BEGINNER: "Débutant",
    Course.Level.INTERMEDIATE: "Intermédiaire",
    Course.Level.ADVANCED: "Avancé",
}
FRONT_TO_LEVEL = {
    "Débutant": Course.Level.BEGINNER,
    "Intermédiaire": Course.Level.INTERMEDIATE,
    "Avancé": Course.Level.ADVANCED,
    "BEGINNER": Course.Level.BEGINNER,
    "INTERMEDIATE": Course.Level.INTERMEDIATE,
    "ADVANCED": Course.Level.ADVANCED,
}

LANG_TO_FRONT = {
    Course.Language.FR: "Français",
    Course.Language.EN: "English",
}
FRONT_TO_LANG = {
    "Français": Course.Language.FR,
    "English": Course.Language.EN,
    "FR": Course.Language.FR,
    "EN": Course.Language.EN,
}

FORMAT_TO_FRONT = {
    Course.Format.RECORDED: "video",
    Course.Format.LIVE: "live",
    Course.Format.HYBRID: "hybrid",
}
FRONT_TO_FORMAT = {
    "video": Course.Format.RECORDED,
    "RECORDED": Course.Format.RECORDED,
    "live": Course.Format.LIVE,
    "LIVE": Course.Format.LIVE,
    "hybrid": Course.Format.HYBRID,
    "HYBRID": Course.Format.HYBRID,
}

PLATFORM_TO_FRONT = {
    LiveSession.Platform.ZOOM: "Zoom",
    LiveSession.Platform.GOOGLE_MEET: "Google Meet",
}


class CategorySerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    nameFr = serializers.CharField(source="name", read_only=True)
    nameEn = serializers.CharField(source="name_en", read_only=True)
    iconName = serializers.CharField(source="icon", read_only=True)
    descriptionFr = serializers.CharField(source="description", read_only=True)
    descriptionEn = serializers.CharField(source="description_en", read_only=True)
    coursesCount = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "nameFr",
            "nameEn",
            "slug",
            "icon",
            "iconName",
            "descriptionFr",
            "descriptionEn",
            "coursesCount",
        ]

    def get_id(self, obj: Category) -> str:
        return obj.slug

    def get_coursesCount(self, obj: Category) -> int:
        return obj.courses.filter(status=Course.Status.PUBLISHED).count()


class LiveSessionSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    courseId = serializers.SerializerMethodField()
    courseSlug = serializers.CharField(source="course.slug", read_only=True)
    courseTitle = serializers.CharField(source="course.title", read_only=True)
    instructorName = serializers.SerializerMethodField()
    scheduledAt = serializers.SerializerMethodField()
    durationMinutes = serializers.IntegerField(source="duration_minutes")
    platform = serializers.SerializerMethodField()
    meetingUrl = serializers.SerializerMethodField()
    attendeesCount = serializers.SerializerMethodField()

    class Meta:
        model = LiveSession
        fields = [
            "id",
            "courseId",
            "courseSlug",
            "courseTitle",
            "title",
            "instructorName",
            "scheduledAt",
            "durationMinutes",
            "timezone",
            "platform",
            "meetingUrl",
            "attendeesCount",
        ]

    def get_id(self, obj: LiveSession) -> str:
        return str(obj.id)

    def get_courseId(self, obj: LiveSession) -> str:
        return str(obj.course_id)

    def get_instructorName(self, obj: LiveSession) -> str:
        return obj.course.teacher.full_name

    def get_scheduledAt(self, obj: LiveSession) -> str:
        return obj.start_datetime.isoformat()

    def get_platform(self, obj: LiveSession) -> str:
        return PLATFORM_TO_FRONT.get(obj.platform, "Zoom")

    def get_meetingUrl(self, obj: LiveSession) -> str:
        if self.context.get("has_full_access", False):
            return obj.meeting_url
        return ""

    def get_attendeesCount(self, obj: LiveSession) -> int:
        return obj.course.enrollments.count()


class LessonSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    writtenContent = serializers.CharField(source="written_content", read_only=True)
    duration = serializers.SerializerMethodField()
    type = serializers.CharField(source="lesson_type", read_only=True)
    videoUrl = serializers.SerializerMethodField()
    bunnyVideoId = serializers.SerializerMethodField()
    isFreePreview = serializers.BooleanField(source="is_free_preview", read_only=True)
    attachments = serializers.SerializerMethodField()
    quizQuestions = serializers.JSONField(source="quiz_questions", read_only=True)
    passingScorePercent = serializers.IntegerField(
        source="passing_score_percent", read_only=True
    )
    comments = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "description",
            "writtenContent",
            "order",
            "duration",
            "duration_minutes",
            "type",
            "videoUrl",
            "bunnyVideoId",
            "isFreePreview",
            "attachments",
            "quizQuestions",
            "passingScorePercent",
            "comments",
        ]

    def _can_access_content(self, obj: Lesson) -> bool:
        return bool(obj.is_free_preview or self.context.get("has_full_access", False))

    def get_id(self, obj: Lesson) -> str:
        return str(obj.id)

    def get_duration(self, obj: Lesson) -> str:
        return f"{obj.duration_minutes} min"

    def get_videoUrl(self, obj: Lesson) -> str:
        if not self._can_access_content(obj):
            return ""
        if obj.bunny_video_id:
            signed = build_signed_embed_url(obj.bunny_video_id)
            if signed:
                return signed
        return obj.video_url or ""

    def get_bunnyVideoId(self, obj: Lesson) -> str:
        if not self._can_access_content(obj):
            return ""
        return obj.bunny_video_id or ""

    def get_attachments(self, obj: Lesson):
        if not self._can_access_content(obj) or not obj.pdf_file:
            return []
        request = self.context.get("request")
        file_url = (
            request.build_absolute_uri(obj.pdf_file.url)
            if request
            else obj.pdf_file.url
        )
        file_name = obj.pdf_file.name.split("/")[-1]
        try:
            size_kb = max(1, round(obj.pdf_file.size / 1024))
            size_str = f"{size_kb} Ko" if size_kb < 1024 else f"{size_kb / 1024:.1f} Mo"
        except Exception:
            size_str = "PDF"
        return [
            {
                "id": f"pdf-{obj.id}",
                "title": f"Support PDF — {obj.title}",
                "fileName": file_name,
                "fileSize": size_str,
                "url": file_url,
            }
        ]

    def get_comments(self, obj: Lesson):
        from enrollments.serializers import LessonCommentSerializer

        qs = obj.comments.select_related("user").all()
        return LessonCommentSerializer(qs, many=True).data


class ChapterSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    lessons = LessonSerializer(many=True, read_only=True)

    class Meta:
        model = Chapter
        fields = ["id", "title", "order", "lessons"]

    def get_id(self, obj: Chapter) -> str:
        return str(obj.id)


class CourseListSerializer(serializers.ModelSerializer):
    """Sérialiseur complet aligné avec l'interface TypeScript `Course`."""

    id = serializers.SerializerMethodField()
    category = serializers.SerializerMethodField()
    level = serializers.SerializerMethodField()
    language = serializers.SerializerMethodField()
    format = serializers.SerializerMethodField()
    priceEur = serializers.SerializerMethodField()
    priceUsd = serializers.SerializerMethodField()
    originalPriceEur = serializers.SerializerMethodField()
    originalPriceUsd = serializers.SerializerMethodField()
    isPopular = serializers.BooleanField(source="is_popular", read_only=True)
    isFeatured = serializers.BooleanField(source="is_featured", read_only=True)
    thumbnail = serializers.SerializerMethodField()
    thumbnailGradient = serializers.CharField(
        source="thumbnail_gradient", read_only=True
    )
    rating = serializers.SerializerMethodField()
    reviewsCount = serializers.SerializerMethodField()
    studentsCount = serializers.SerializerMethodField()
    totalDuration = serializers.SerializerMethodField()
    updatedAt = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    rejectionReason = serializers.CharField(source="rejection_reason", read_only=True)
    instructor = UserPublicSerializer(source="teacher", read_only=True)
    learningObjectives = serializers.JSONField(
        source="learning_objectives", read_only=True
    )
    chapters = ChapterSerializer(many=True, read_only=True)
    liveSessions = LiveSessionSerializer(
        source="live_sessions", many=True, read_only=True
    )
    reviews = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "slug",
            "title",
            "subtitle",
            "description",
            "category",
            "level",
            "language",
            "format",
            "price",
            "currency",
            "priceEur",
            "priceUsd",
            "originalPriceEur",
            "originalPriceUsd",
            "isPopular",
            "isFeatured",
            "thumbnail",
            "thumbnailGradient",
            "rating",
            "reviewsCount",
            "studentsCount",
            "totalDuration",
            "updatedAt",
            "status",
            "rejectionReason",
            "instructor",
            "learningObjectives",
            "requirements",
            "chapters",
            "liveSessions",
            "reviews",
        ]

    def get_id(self, obj: Course) -> str:
        return str(obj.id)

    def get_category(self, obj: Course) -> str:
        return obj.category.name if obj.category else "Général"

    def get_level(self, obj: Course) -> str:
        return LEVEL_TO_FRONT.get(obj.level, "Débutant")

    def get_language(self, obj: Course) -> str:
        return LANG_TO_FRONT.get(obj.language, "Français")

    def get_format(self, obj: Course) -> str:
        return FORMAT_TO_FRONT.get(obj.format, "video")

    def get_priceEur(self, obj: Course) -> float:
        return float(obj.price or 0)

    def get_priceUsd(self, obj: Course) -> float:
        return round(float(obj.price or 0) * 1.09, 2)

    def get_originalPriceEur(self, obj: Course):
        return float(obj.original_price) if obj.original_price is not None else None

    def get_originalPriceUsd(self, obj: Course):
        return (
            round(float(obj.original_price) * 1.09, 2)
            if obj.original_price is not None
            else None
        )

    def get_thumbnail(self, obj: Course) -> str:
        if not obj.thumbnail:
            return ""
        request = self.context.get("request")
        return (
            request.build_absolute_uri(obj.thumbnail.url)
            if request
            else obj.thumbnail.url
        )

    def get_rating(self, obj: Course) -> float:
        agg = obj.reviews.aggregate(avg=Avg("rating"))
        return round(float(agg["avg"] or 4.8), 1)

    def get_reviewsCount(self, obj: Course) -> int:
        return obj.reviews.count()

    def get_studentsCount(self, obj: Course) -> int:
        return obj.enrollments.count()

    def get_totalDuration(self, obj: Course) -> str:
        total_min = sum(
            lesson.duration_minutes
            for ch in obj.chapters.all()
            for lesson in ch.lessons.all()
        )
        if total_min < 60:
            return f"{total_min} min"
        hours = total_min // 60
        rem = total_min % 60
        return f"{hours}h {rem:02d}m" if rem else f"{hours}h"

    def get_updatedAt(self, obj: Course) -> str:
        return obj.updated_at.strftime("%Y-%m-%d")

    def get_status(self, obj: Course) -> str:
        return obj.status.lower()

    def get_reviews(self, obj: Course):
        from enrollments.serializers import ReviewSerializer

        qs = obj.reviews.select_related("student").all()
        return ReviewSerializer(qs, many=True).data


class CourseWriteSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    level = serializers.CharField(required=False, default="BEGINNER")
    language = serializers.CharField(required=False, default="FR")
    format = serializers.CharField(required=False, default="RECORDED")
    price = serializers.DecimalField(
        max_digits=10, decimal_places=2, required=False, default=Decimal("0.00")
    )

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "subtitle",
            "slug",
            "description",
            "category",
            "category_name",
            "thumbnail",
            "thumbnail_gradient",
            "level",
            "language",
            "format",
            "price",
            "original_price",
            "currency",
            "status",
            "learning_objectives",
            "requirements",
        ]
        read_only_fields = ["id", "slug"]

    def validate_thumbnail(self, value):
        return validate_image_upload(value, max_mb=5)

    def validate_level(self, value):
        return FRONT_TO_LEVEL.get(value, Course.Level.BEGINNER)

    def validate_language(self, value):
        return FRONT_TO_LANG.get(value, Course.Language.FR)

    def validate_format(self, value):
        return FRONT_TO_FORMAT.get(value, Course.Format.RECORDED)

    def validate_status(self, value):
        upper = str(value).upper()
        if upper in ("DRAFT", "PENDING"):
            return upper
        return Course.Status.DRAFT

    def create(self, validated_data):
        cat_name = validated_data.pop("category_name", "").strip()
        if cat_name and not validated_data.get("category"):
            cat, _ = Category.objects.get_or_create(name=cat_name)
            validated_data["category"] = cat
        return super().create(validated_data)

    def update(self, instance, validated_data):
        cat_name = validated_data.pop("category_name", "").strip()
        if cat_name:
            cat, _ = Category.objects.get_or_create(name=cat_name)
            validated_data["category"] = cat
        return super().update(instance, validated_data)


class ChapterWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Chapter
        fields = ["id", "title", "order"]


class LessonWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = [
            "id",
            "title",
            "description",
            "written_content",
            "order",
            "lesson_type",
            "video_url",
            "bunny_video_id",
            "duration_minutes",
            "is_free_preview",
            "pdf_file",
            "quiz_questions",
            "passing_score_percent",
        ]

    def validate_pdf_file(self, value):
        return validate_pdf_upload(value, max_mb=20)


class LiveSessionWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = LiveSession
        fields = [
            "id",
            "course",
            "title",
            "start_datetime",
            "duration_minutes",
            "timezone",
            "meeting_url",
            "platform",
        ]

