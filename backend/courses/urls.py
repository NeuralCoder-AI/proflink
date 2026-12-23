from django.urls import path

from .views import (
    AdminCourseListView,
    AdminModerateCourseView,
    CategoryListView,
    PublicCourseDetailView,
    PublicCourseListView,
    PublicLiveSessionListView,
    TeacherBunnyVideoInitUploadView,
    TeacherChapterCreateView,
    TeacherChapterDetailView,
    TeacherCourseDetailView,
    TeacherCourseListCreateView,
    TeacherCourseSubmitView,
    TeacherDashboardView,
    TeacherLessonCreateView,
    TeacherLessonDetailView,
    TeacherLiveSessionDeleteView,
    TeacherLiveSessionListCreateView,
)

urlpatterns = [
    # Public
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("courses/", PublicCourseListView.as_view(), name="course-list"),
    path("courses/<slug:slug>/", PublicCourseDetailView.as_view(), name="course-detail"),
    path("live-sessions/", PublicLiveSessionListView.as_view(), name="live-session-list"),
    # Teacher
    path("teacher/dashboard/", TeacherDashboardView.as_view(), name="teacher-dashboard"),
    path("teacher/courses/", TeacherCourseListCreateView.as_view(), name="teacher-courses"),
    path("teacher/courses/<int:course_id>/", TeacherCourseDetailView.as_view(), name="teacher-course-detail"),
    path("teacher/courses/<int:course_id>/submit/", TeacherCourseSubmitView.as_view(), name="teacher-course-submit"),
    path("teacher/courses/<int:course_id>/chapters/", TeacherChapterCreateView.as_view(), name="teacher-chapter-create"),
    path("teacher/chapters/<int:chapter_id>/", TeacherChapterDetailView.as_view(), name="teacher-chapter-detail"),
    path("teacher/chapters/<int:chapter_id>/lessons/", TeacherLessonCreateView.as_view(), name="teacher-lesson-create"),
    path("teacher/lessons/<int:lesson_id>/", TeacherLessonDetailView.as_view(), name="teacher-lesson-detail"),
    path("teacher/live-sessions/", TeacherLiveSessionListCreateView.as_view(), name="teacher-live-sessions"),
    path("teacher/live-sessions/<int:session_id>/", TeacherLiveSessionDeleteView.as_view(), name="teacher-live-session-delete"),
    path("teacher/videos/init-upload/", TeacherBunnyVideoInitUploadView.as_view(), name="teacher-bunny-init-upload"),
    # Admin Moderation
    path("admin/courses/", AdminCourseListView.as_view(), name="admin-courses"),
    path("admin/courses/<int:course_id>/moderate/", AdminModerateCourseView.as_view(), name="admin-moderate-course"),
]

