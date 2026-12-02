from django.contrib import admin
from .models import (
    Role,
    Permission,
    RolePermission,
    UserGroup,
    UserGroupMember,
    GroupPermission,
    UserPermission,
)


admin.site.register(Role)
admin.site.register(Permission)
admin.site.register(RolePermission)
admin.site.register(UserGroup)
admin.site.register(UserGroupMember)
admin.site.register(GroupPermission)
admin.site.register(UserPermission)
