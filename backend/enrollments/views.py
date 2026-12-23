from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Course, Lesson
from courses.serializers import CourseListSerializer
from notifications.models import Notification
from users.models import User
from .models import (
    Enrollment,
    LessonComment,
    LessonNote,
    LessonProgress,
    Review,
    Wishlist,
)
from .serializers import (
    EnrollmentSerializer,
    LessonCommentSerializer,
    LessonNoteSerializer,
    ReviewSerializer,
    WishlistSerializer,
)


class StudentEnrollmentListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = (
            Enrollment.objects.filter(student=request.user)
            .select_related("course")
            .prefetch_related("lesson_progress")
        )
        return Response(EnrollmentSerializer(qs, many=True).data)


class StudentCoursePlayerView(APIView):
    """Lecteur sécurisé : retourne les URLs vidéo & PDF uniquement si inscrit ou aperçu gratuit."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, slug):
        course = get_object_or_404(
            Course.objects.select_related("category", "teacher").prefetch_related(
                "chapters__lessons__comments__user",
                "live_sessions",
                "reviews__student",
            ),
            slug=slug,
        )
        enrollment = Enrollment.objects.filter(
            student=request.user, course=course
        ).first()
        is_owner_or_admin = (
            course.teacher_id == request.user.id
            or request.user.role == User.Role.ADMIN
            or request.user.is_superuser
        )
        has_access = bool(enrollment or is_owner_or_admin)
        if not has_access:
            return Response(
                {
                    "detail": "Vous n'êtes pas inscrit à ce cours. Seules les leçons en aperçu gratuit sont accessibles.",
                    "course": CourseListSerializer(
                        course, context={"request": request, "has_full_access": False}
                    ).data,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(
            {
                "course": CourseListSerializer(
                    course, context={"request": request, "has_full_access": True}
                ).data,
                "enrollment": (
                    EnrollmentSerializer(enrollment).data if enrollment else None
                ),
            }
        )


class StudentToggleLessonCompleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, lesson_id):
        lesson = get_object_or_404(
            Lesson.objects.select_related("chapter__course"), pk=lesson_id
        )
        course = lesson.chapter.course
        enrollment = get_object_or_404(
            Enrollment, student=request.user, course=course
        )
        was_completed_before = enrollment.is_completed

        lp, _ = LessonProgress.objects.get_or_create(
            enrollment=enrollment, lesson=lesson
        )
        explicit = request.data.get("is_completed")
        if explicit is not None:
            lp.is_completed = bool(explicit)
        else:
            lp.is_completed = not lp.is_completed
        lp.completed_at = timezone.now() if lp.is_completed else None
        lp.save()

        new_pct = enrollment.recalculate_progress()
        if enrollment.is_completed and not was_completed_before:
            Notification.objects.create(
                user=request.user,
                title="Attestation de réussite débloquée !",
                title_en="Completion certificate unlocked!",
                message=f"Bravo ! Vous avez terminé « {course.title} » à 100 %. Code certificat : {enrollment.certificate_code}",
                message_en=f"Congrats! You completed '{course.title}' 100%. Certificate ID: {enrollment.certificate_code}",
                type=Notification.Type.ACHIEVEMENT,
                href=f"/verify/{enrollment.certificate_code}",
            )

        return Response(
            {
                "lessonId": str(lesson.id),
                "isCompleted": lp.is_completed,
                "progressPercentage": new_pct,
                "enrollment": EnrollmentSerializer(enrollment).data,
            }
        )


class StudentLessonNoteListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = LessonNote.objects.filter(student=request.user).select_related(
            "lesson__chapter__course"
        )
        lesson_id = request.query_params.get("lesson_id")
        course_slug = request.query_params.get("course_slug")
        if lesson_id:
            qs = qs.filter(lesson_id=lesson_id)
        if course_slug:
            qs = qs.filter(lesson__chapter__course__slug=course_slug)
        return Response(LessonNoteSerializer(qs, many=True).data)

    def post(self, request):
        lesson_id = request.data.get("lesson_id") or request.data.get("lessonId")
        content = str(request.data.get("content", "")).strip()
        ts = request.data.get("timestamp_seconds") or request.data.get("timestampSeconds")
        if not lesson_id or not content:
            return Response(
                {"detail": "lesson_id et content sont requis."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        lesson = get_object_or_404(Lesson, pk=lesson_id)
        note = LessonNote.objects.create(
            student=request.user,
            lesson=lesson,
            content=content,
            timestamp_seconds=int(ts) if ts is not None else None,
        )
        return Response(LessonNoteSerializer(note).data, status=status.HTTP_201_CREATED)


class StudentLessonNoteDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, note_id):
        note = get_object_or_404(LessonNote, pk=note_id, student=request.user)
        if "content" in request.data:
            note.content = str(request.data["content"]).strip()
        if "timestamp_seconds" in request.data or "timestampSeconds" in request.data:
            ts = request.data.get("timestamp_seconds", request.data.get("timestampSeconds"))
            note.timestamp_seconds = int(ts) if ts is not None else None
        note.save()
        return Response(LessonNoteSerializer(note).data)

    def delete(self, request, note_id):
        note = get_object_or_404(LessonNote, pk=note_id, student=request.user)
        note.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class LessonCommentListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, lesson_id):
        lesson = get_object_or_404(Lesson, pk=lesson_id)
        qs = lesson.comments.select_related("user").all()
        return Response(LessonCommentSerializer(qs, many=True).data)

    def post(self, request, lesson_id):
        lesson = get_object_or_404(Lesson, pk=lesson_id)
        content = str(request.data.get("content", "")).strip()
        if not content:
            return Response(
                {"detail": "Le commentaire ne peut pas être vide."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        parent_id = request.data.get("parent_id") or request.data.get("parent")
        parent = None
        if parent_id:
            parent = get_object_or_404(LessonComment, pk=parent_id, lesson=lesson)

        comment = LessonComment.objects.create(
            user=request.user, lesson=lesson, parent=parent, content=content
        )
        return Response(
            LessonCommentSerializer(comment).data, status=status.HTTP_201_CREATED
        )


class CourseReviewListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get(self, request, slug):
        course = get_object_or_404(Course, slug=slug)
        qs = course.reviews.select_related("student").all()
        return Response(ReviewSerializer(qs, many=True).data)

    def post(self, request, slug):
        course = get_object_or_404(Course, slug=slug)
        is_enrolled = Enrollment.objects.filter(
            student=request.user, course=course
        ).exists()
        if not is_enrolled and request.user.role != User.Role.ADMIN:
            return Response(
                {"detail": "Vous devez être inscrit à ce cours pour laisser un avis."},
                status=status.HTTP_403_FORBIDDEN,
            )
        try:
            rating = int(request.data.get("rating", 5))
        except (TypeError, ValueError):
            return Response(
                {"detail": "La note doit être comprise entre 1 et 5."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not 1 <= rating <= 5:
            return Response(
                {"detail": "La note doit être comprise entre 1 et 5."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        comment = str(request.data.get("comment", "")).strip()
        review, _ = Review.objects.update_or_create(
            student=request.user,
            course=course,
            defaults={"rating": rating, "comment": comment},
        )
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class StudentWishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        qs = Wishlist.objects.filter(student=request.user).select_related(
            "course__category", "course__teacher"
        )
        return Response(
            WishlistSerializer(
                qs, many=True, context={"request": request, "has_full_access": False}
            ).data
        )

    def post(self, request):
        slug = request.data.get("course_slug") or request.data.get("courseSlug")
        course = get_object_or_404(Course, slug=slug)
        item, created = Wishlist.objects.get_or_create(
            student=request.user, course=course
        )
        if not created:
            item.delete()
            return Response({"wishlisted": False, "courseSlug": course.slug})
        return Response(
            {"wishlisted": True, "courseSlug": course.slug},
            status=status.HTTP_201_CREATED,
        )


class VerifyCertificateView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, code):
        enrollment = get_object_or_404(
            Enrollment.objects.select_related("student", "course__teacher"),
            certificate_code=code,
            is_completed=True,
        )
        return Response(
            {
                "valid": True,
                "certificateCode": str(enrollment.certificate_code),
                "studentName": enrollment.student.full_name,
                "courseTitle": enrollment.course.title,
                "courseSlug": enrollment.course.slug,
                "instructorName": enrollment.course.teacher.full_name,
                "completedAt": (
                    enrollment.completed_at.strftime("%Y-%m-%d")
                    if enrollment.completed_at
                    else None
                ),
            }
        )

