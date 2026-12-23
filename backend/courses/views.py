from math import ceil

from django.db.models import Avg, Count, Q, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from enrollments.models import Enrollment
from notifications.models import Notification
from payments.models import Transaction
from users.models import User
from users.permissions import IsAdmin, IsTeacher
from .bunny import create_bunny_video_for_tus, is_bunny_configured
from .models import Category, Chapter, Course, Lesson, LiveSession
from .serializers import (
    FRONT_TO_FORMAT,
    FRONT_TO_LANG,
    FRONT_TO_LEVEL,
    CategorySerializer,
    ChapterSerializer,
    ChapterWriteSerializer,
    CourseListSerializer,
    CourseWriteSerializer,
    LessonSerializer,
    LessonWriteSerializer,
    LiveSessionSerializer,
    LiveSessionWriteSerializer,
)


def _user_has_full_course_access(user, course: Course) -> bool:
    if not user or not user.is_authenticated:
        return False
    if user.role == User.Role.ADMIN or user.is_superuser:
        return True
    if course.teacher_id == user.id:
        return True
    return Enrollment.objects.filter(student=user, course=course).exists()


class CategoryListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CategorySerializer
    queryset = Category.objects.all()


class PublicCourseListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CourseListSerializer

    def get_queryset(self):
        qs = (
            Course.objects.filter(status=Course.Status.PUBLISHED)
            .select_related("category", "teacher")
            .prefetch_related(
                "chapters__lessons__comments__user",
                "live_sessions",
                "reviews__student",
                "enrollments",
            )
        )
        params = self.request.query_params
        q = params.get("q") or params.get("search") or params.get("query")
        if q:
            qs = qs.filter(
                Q(title__icontains=q)
                | Q(subtitle__icontains=q)
                | Q(description__icontains=q)
                | Q(category__name__icontains=q)
                | Q(teacher__first_name__icontains=q)
                | Q(teacher__last_name__icontains=q)
            )
        category = params.get("category")
        if category and category != "ALL":
            qs = qs.filter(Q(category__slug=category) | Q(category__name__iexact=category))
        level = params.get("level")
        if level and level != "ALL":
            mapped = FRONT_TO_LEVEL.get(level, level.upper())
            qs = qs.filter(level=mapped)
        language = params.get("language")
        if language and language != "ALL":
            mapped = FRONT_TO_LANG.get(language, language.upper())
            qs = qs.filter(language=mapped)
        fmt = params.get("format")
        if fmt and fmt != "ALL":
            mapped = FRONT_TO_FORMAT.get(fmt, fmt.upper())
            qs = qs.filter(format=mapped)
        price_filter = params.get("price")
        if price_filter == "free":
            qs = qs.filter(price=0)
        elif price_filter == "paid":
            qs = qs.filter(price__gt=0)

        sort_by = params.get("sort_by") or params.get("sortBy")
        if sort_by == "price-asc":
            qs = qs.order_by("price", "-created_at")
        elif sort_by == "price-desc":
            qs = qs.order_by("-price", "-created_at")
        elif sort_by == "rating":
            qs = qs.annotate(avg_rating=Avg("reviews__rating")).order_by("-avg_rating", "-created_at")
        elif sort_by == "popular":
            qs = qs.annotate(enr_count=Count("enrollments")).order_by("-enr_count", "-created_at")
        return qs

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page_param = request.query_params.get("page")
        if page_param:
            try:
                page = max(1, int(page_param))
                page_size = min(50, max(1, int(request.query_params.get("page_size", 12))))
            except ValueError:
                page, page_size = 1, 12
            total = queryset.count()
            start = (page - 1) * page_size
            slice_qs = queryset[start : start + page_size]
            serializer = self.get_serializer(slice_qs, many=True)
            return Response(
                {
                    "count": total,
                    "page": page,
                    "page_size": page_size,
                    "total_pages": max(1, ceil(total / page_size)),
                    "results": serializer.data,
                }
            )
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["has_full_access"] = False
        return ctx


class PublicCourseDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, slug):
        course = get_object_or_404(
            Course.objects.select_related("category", "teacher").prefetch_related(
                "chapters__lessons__comments__user",
                "live_sessions",
                "reviews__student",
                "enrollments",
            ),
            slug=slug,
        )
        has_access = _user_has_full_course_access(request.user, course)
        if course.status != Course.Status.PUBLISHED and not has_access:
            return Response(
                {"detail": "Ce cours n'est pas encore publié."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = CourseListSerializer(
            course, context={"request": request, "has_full_access": has_access}
        )
        return Response(serializer.data)


class PublicLiveSessionListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = LiveSessionSerializer

    def get_queryset(self):
        return LiveSession.objects.filter(
            course__status=Course.Status.PUBLISHED
        ).select_related("course__teacher")

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["has_full_access"] = bool(
            self.request.user and self.request.user.is_authenticated
        )
        return ctx


# ======================== TEACHER ENDPOINTS ========================


class TeacherDashboardView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        teacher = request.user
        my_courses = Course.objects.filter(teacher=teacher)
        published_count = my_courses.filter(status=Course.Status.PUBLISHED).count()
        pending_count = my_courses.filter(status=Course.Status.PENDING).count()
        students_count = Enrollment.objects.filter(course__teacher=teacher).count()
        net_revenue = (
            Transaction.objects.filter(
                course__teacher=teacher, status=Transaction.Status.COMPLETED
            ).aggregate(total=Sum("teacher_net_amount"))["total"]
            or 0
        )
        upcoming_lives = LiveSession.objects.filter(
            course__teacher=teacher, start_datetime__gte=timezone.now()
        ).select_related("course__teacher")

        return Response(
            {
                "total_courses": my_courses.count(),
                "published_courses": published_count,
                "pending_courses": pending_count,
                "enrolled_students": students_count,
                "net_revenue_eur": float(net_revenue),
                "upcoming_live_sessions": LiveSessionSerializer(
                    upcoming_lives,
                    many=True,
                    context={"request": request, "has_full_access": True},
                ).data,
            }
        )


class TeacherCourseListCreateView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def get(self, request):
        qs = (
            Course.objects.filter(teacher=request.user)
            .select_related("category", "teacher")
            .prefetch_related(
                "chapters__lessons__comments__user",
                "live_sessions",
                "reviews__student",
                "enrollments",
            )
        )
        return Response(
            CourseListSerializer(
                qs, many=True, context={"request": request, "has_full_access": True}
            ).data
        )

    def post(self, request):
        serializer = CourseWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        course = serializer.save(teacher=request.user)

        if course.status == Course.Status.PENDING:
            for admin_user in User.objects.filter(role=User.Role.ADMIN):
                Notification.objects.create(
                    user=admin_user,
                    title="Nouveau cours soumis à validation",
                    title_en="New course submitted for review",
                    message=f"{request.user.full_name} a soumis « {course.title} ».",
                    message_en=f"{request.user.full_name} submitted '{course.title}'.",
                    type=Notification.Type.MODERATION,
                    href="/admin/moderation?tab=courses",
                )

        return Response(
            CourseListSerializer(
                course, context={"request": request, "has_full_access": True}
            ).data,
            status=status.HTTP_201_CREATED,
        )


class TeacherCourseDetailView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def _get_course(self, request, course_id):
        if request.user.role == User.Role.ADMIN or request.user.is_superuser:
            return get_object_or_404(Course, pk=course_id)
        return get_object_or_404(Course, pk=course_id, teacher=request.user)

    def get(self, request, course_id):
        course = self._get_course(request, course_id)
        return Response(
            CourseListSerializer(
                course, context={"request": request, "has_full_access": True}
            ).data
        )

    def patch(self, request, course_id):
        course = self._get_course(request, course_id)
        serializer = CourseWriteSerializer(course, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        course = serializer.save()
        return Response(
            CourseListSerializer(
                course, context={"request": request, "has_full_access": True}
            ).data
        )

    def delete(self, request, course_id):
        course = self._get_course(request, course_id)
        course.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherCourseSubmitView(APIView):
    permission_classes = [IsTeacher]

    def post(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id, teacher=request.user)
        course.status = Course.Status.PENDING
        course.rejection_reason = ""
        course.save(update_fields=["status", "rejection_reason", "updated_at"])

        for admin_user in User.objects.filter(role=User.Role.ADMIN):
            Notification.objects.create(
                user=admin_user,
                title="Cours soumis à modération",
                title_en="Course submitted for moderation",
                message=f"« {course.title} » attend votre validation.",
                message_en=f"'{course.title}' is awaiting approval.",
                type=Notification.Type.MODERATION,
                href="/admin/moderation?tab=courses",
            )

        return Response(
            CourseListSerializer(
                course, context={"request": request, "has_full_access": True}
            ).data
        )


class TeacherChapterCreateView(APIView):
    permission_classes = [IsTeacher]

    def post(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id, teacher=request.user)
        serializer = ChapterWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        chapter = serializer.save(course=course)
        return Response(
            ChapterSerializer(
                chapter, context={"request": request, "has_full_access": True}
            ).data,
            status=status.HTTP_201_CREATED,
        )


class TeacherChapterDetailView(APIView):
    permission_classes = [IsTeacher]

    def patch(self, request, chapter_id):
        chapter = get_object_or_404(Chapter, pk=chapter_id, course__teacher=request.user)
        serializer = ChapterWriteSerializer(chapter, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        chapter = serializer.save()
        return Response(
            ChapterSerializer(
                chapter, context={"request": request, "has_full_access": True}
            ).data
        )

    def delete(self, request, chapter_id):
        chapter = get_object_or_404(Chapter, pk=chapter_id, course__teacher=request.user)
        chapter.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherLessonCreateView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def post(self, request, chapter_id):
        chapter = get_object_or_404(
            Chapter, pk=chapter_id, course__teacher=request.user
        )
        serializer = LessonWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        lesson = serializer.save(chapter=chapter)
        return Response(
            LessonSerializer(
                lesson, context={"request": request, "has_full_access": True}
            ).data,
            status=status.HTTP_201_CREATED,
        )


class TeacherLessonDetailView(APIView):
    permission_classes = [IsTeacher]
    parser_classes = [parsers.JSONParser, parsers.MultiPartParser, parsers.FormParser]

    def patch(self, request, lesson_id):
        lesson = get_object_or_404(
            Lesson, pk=lesson_id, chapter__course__teacher=request.user
        )
        serializer = LessonWriteSerializer(lesson, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        lesson = serializer.save()
        return Response(
            LessonSerializer(
                lesson, context={"request": request, "has_full_access": True}
            ).data
        )

    def delete(self, request, lesson_id):
        lesson = get_object_or_404(
            Lesson, pk=lesson_id, chapter__course__teacher=request.user
        )
        lesson.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherLiveSessionListCreateView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        qs = LiveSession.objects.filter(
            course__teacher=request.user
        ).select_related("course__teacher")
        return Response(
            LiveSessionSerializer(
                qs, many=True, context={"request": request, "has_full_access": True}
            ).data
        )

    def post(self, request):
        course = get_object_or_404(
            Course, pk=request.data.get("course"), teacher=request.user
        )
        serializer = LiveSessionWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        session = serializer.save(course=course)
        return Response(
            LiveSessionSerializer(
                session, context={"request": request, "has_full_access": True}
            ).data,
            status=status.HTTP_201_CREATED,
        )


class TeacherLiveSessionDeleteView(APIView):
    permission_classes = [IsTeacher]

    def delete(self, request, session_id):
        session = get_object_or_404(
            LiveSession, pk=session_id, course__teacher=request.user
        )
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TeacherBunnyVideoInitUploadView(APIView):
    """Initialise un upload direct TUS vers Bunny Stream pour les professeurs."""

    permission_classes = [IsTeacher]

    def post(self, request):
        title = str(request.data.get("title", "Leçon vidéo Proflink")).strip()
        if not is_bunny_configured():
            return Response(
                {
                    "detail": (
                        "Bunny Stream n'est pas encore configuré sur ce serveur "
                        "(BUNNY_LIBRARY_ID / BUNNY_API_KEY)."
                    )
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        try:
            tus_payload = create_bunny_video_for_tus(title=title)
        except Exception as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response(tus_payload, status=status.HTTP_201_CREATED)


# ======================== ADMIN MODERATION ENDPOINTS ========================


class AdminCourseListView(generics.ListAPIView):
    permission_classes = [IsAdmin]
    serializer_class = CourseListSerializer

    def get_queryset(self):
        qs = Course.objects.all().select_related("category", "teacher").prefetch_related(
            "chapters__lessons__comments__user",
            "live_sessions",
            "reviews__student",
            "enrollments",
        )
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param.upper())
        return qs

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["has_full_access"] = True
        return ctx


class AdminModerateCourseView(APIView):
    permission_classes = [IsAdmin]

    def post(self, request, course_id):
        course = get_object_or_404(Course, pk=course_id)
        action = str(request.data.get("status", "")).upper()
        reason = str(
            request.data.get("rejection_reason") or request.data.get("reason") or ""
        )

        if action not in ("PUBLISHED", "REJECTED", "PENDING", "DRAFT"):
            return Response(
                {"detail": "Statut invalide. Utilisez PUBLISHED ou REJECTED."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        course.status = action
        course.rejection_reason = reason if action == "REJECTED" else ""
        course.save(update_fields=["status", "rejection_reason", "updated_at"])

        Notification.objects.create(
            user=course.teacher,
            title=(
                "Cours approuvé et publié !"
                if action == "PUBLISHED"
                else "Cours refusé par la modération"
            ),
            title_en=(
                "Course approved and published!"
                if action == "PUBLISHED"
                else "Course rejected by moderation"
            ),
            message=(
                f"Votre cours « {course.title} » est désormais en ligne dans le catalogue."
                if action == "PUBLISHED"
                else f"Votre cours « {course.title} » a été refusé : {reason or 'veuillez vérifier le contenu.'}"
            ),
            message_en=(
                f"Your course '{course.title}' is now live in the catalog."
                if action == "PUBLISHED"
                else f"Your course '{course.title}' was rejected: {reason or 'please review the content.'}"
            ),
            type=Notification.Type.MODERATION,
            href="/teacher/courses",
        )

        return Response(
            CourseListSerializer(
                course, context={"request": request, "has_full_access": True}
            ).data
        )

