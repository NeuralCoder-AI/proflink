from django.urls import path

from .views import (
    CourseReviewListCreateView,
    LessonCommentListCreateView,
    StudentCoursePlayerView,
    StudentEnrollmentListView,
    StudentLessonNoteDetailView,
    StudentLessonNoteListCreateView,
    StudentToggleLessonCompleteView,
    StudentWishlistView,
    VerifyCertificateView,
)

urlpatterns = [
    path("student/enrollments/", StudentEnrollmentListView.as_view(), name="student-enrollments"),
    path("student/courses/<slug:slug>/learn/", StudentCoursePlayerView.as_view(), name="student-course-player"),
    path("student/lessons/<int:lesson_id>/complete/", StudentToggleLessonCompleteView.as_view(), name="student-lesson-complete"),
    path("student/notes/", StudentLessonNoteListCreateView.as_view(), name="student-notes"),
    path("student/notes/<int:note_id>/", StudentLessonNoteDetailView.as_view(), name="student-note-detail"),
    path("student/lessons/<int:lesson_id>/comments/", LessonCommentListCreateView.as_view(), name="lesson-comments"),
    path("student/wishlist/", StudentWishlistView.as_view(), name="student-wishlist"),
    path("courses/<slug:slug>/reviews/", CourseReviewListCreateView.as_view(), name="course-reviews"),
    path("certificates/<uuid:code>/verify/", VerifyCertificateView.as_view(), name="verify-certificate"),
]

