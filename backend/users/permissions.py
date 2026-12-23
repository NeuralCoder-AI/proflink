from rest_framework import permissions


class IsTeacher(permissions.BasePermission):
    message = "Accès réservé aux professeurs Proflink."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role in ("TEACHER", "ADMIN")
        )


class IsAdmin(permissions.BasePermission):
    message = "Accès réservé aux administrateurs Proflink."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.role == "ADMIN" or request.user.is_superuser)
        )


class IsEnrolledStudent(permissions.BasePermission):
    message = "Vous devez être inscrit à ce cours pour accéder à cette ressource."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.role == "ADMIN" or request.user.is_superuser:
            return True
        course = getattr(obj, "course", obj)
        if getattr(course, "teacher_id", None) == request.user.id:
            return True
        from enrollments.models import Enrollment

        return Enrollment.objects.filter(
            student=request.user, course=course
        ).exists()

