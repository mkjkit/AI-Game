
from rest_framework.permissions import BasePermission


def is_platform_admin(user):
    return (
        user
        and user.is_authenticated
        and (
            user.is_superuser
            or user.role == "SUPER_ADMIN"
        )
    )


class IsPlatformAdmin(BasePermission):
    def has_permission(self, request, view):
        return is_platform_admin(request.user)
