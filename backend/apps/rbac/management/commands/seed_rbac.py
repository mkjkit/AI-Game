from django.core.management.base import BaseCommand
from apps.rbac.models import Role, Permission, RolePermission


ROLES = [
    ("SUPER_ADMIN", "Super Admin"),
    ("SCHOOL_ADMIN", "School Admin"),
    ("TEACHER", "Teacher"),
    ("STUDENT", "Student"),
    ("PARENT", "Parent"),
]

PERMISSIONS = [
    ("school.view", "View School", "Schools"),
    ("school.create", "Create School", "Schools"),
    ("school.update", "Update School", "Schools"),
    ("school.approve", "Approve School", "Schools"),
    ("teacher.view", "View Teachers", "Teachers"),
    ("teacher.create", "Create Teachers", "Teachers"),
    ("student.view", "View Students", "Students"),
    ("student.create", "Create Students", "Students"),
    ("student.import", "Import Students", "Students"),
    ("parent.view", "View Parents", "Parents"),
    ("assignment.create", "Create Assignments", "Assignments"),
    ("assignment.evaluate", "Evaluate Assignments", "Assignments"),
    ("report.view", "View Reports", "Reports"),
    ("rbac.manage", "Manage Permissions", "RBAC"),
]


class Command(BaseCommand):
    help = "Create initial platform roles and permissions"

    def handle(self, *args, **options):
        roles = {}

        for code, name in ROLES:
            role, _ = Role.objects.update_or_create(
                code=code,
                defaults={"name": name, "is_system_role": True},
            )
            roles[code] = role

        permissions = {}

        for code, name, module in PERMISSIONS:
            permission, _ = Permission.objects.update_or_create(
                code=code,
                defaults={"name": name, "module": module},
            )
            permissions[code] = permission

        # Initial platform-wide Super Admin permissions.
        for permission in permissions.values():
            RolePermission.objects.get_or_create(
                role=roles["SUPER_ADMIN"],
                permission=permission,
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Initial roles and permissions created successfully."
            )
        )
