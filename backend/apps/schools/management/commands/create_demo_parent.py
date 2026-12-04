from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.schools.models import (
    ParentStudentLink,
    School,
    SchoolMembership,
    StudentEnrollment,
)

DEMO_USERNAME = "demo_parent"
DEMO_EMAIL = "demo.parent@example.test"
DEMO_PASSWORD = "ParentDemo@2026!"


class Command(BaseCommand):
    help = "Create or reset a local demo parent linked to an active student."

    def add_arguments(self, parser):
        parser.add_argument("--school-id", dest="school_id")
        parser.add_argument("--student-username", dest="student_username")

    @transaction.atomic
    def handle(self, *args, **options):
        User = get_user_model()
        schools = School.objects.filter(status=School.Status.APPROVED)
        school_id = options.get("school_id")
        if school_id:
            school = schools.filter(school_id=school_id).first() or schools.filter(pk=school_id).first()
        else:
            school = schools.order_by("id").first()
        if not school or school.status != School.Status.APPROVED:
            raise CommandError("No approved school found. Approve a school before creating the demo parent.")

        enrollments = StudentEnrollment.objects.filter(
            school=school,
            status=StudentEnrollment.Status.ACTIVE,
            student__is_active=True,
        ).select_related("student").order_by("id")
        student_username = options.get("student_username")
        if student_username:
            enrollments = enrollments.filter(student__username=student_username)
        enrollment = enrollments.first()
        if not enrollment:
            raise CommandError(
                "No active student enrollment found in this school. Create/enroll a student first. "
                "You may specify --student-username."
            )

        parent = User.objects.filter(username=DEMO_USERNAME).first()
        if parent and parent.role != User.Role.PARENT:
            raise CommandError(
                f"Username '{DEMO_USERNAME}' already exists with role {parent.role}."
            )
        if parent is None:
            parent = User(username=DEMO_USERNAME, role=User.Role.PARENT)
        parent.email = DEMO_EMAIL
        parent.first_name = "Demo"
        parent.last_name = "Parent"
        parent.role = User.Role.PARENT
        parent.is_active = True
        parent.set_password(DEMO_PASSWORD)
        parent.save()

        membership, _ = SchoolMembership.objects.get_or_create(
            school=school,
            user=parent,
            defaults={"role": SchoolMembership.Role.PARENT, "is_active": True},
        )
        if membership.role != SchoolMembership.Role.PARENT:
            raise CommandError("Existing parent school membership has a conflicting role.")
        if not membership.is_active:
            membership.is_active = True
            membership.save(update_fields=["is_active"])

        link, _ = ParentStudentLink.objects.get_or_create(
            school=school,
            parent=parent,
            student=enrollment.student,
            defaults={
                "relationship": ParentStudentLink.Relationship.GUARDIAN,
                "parent_phone": "",
                "is_active": True,
            },
        )
        if not link.is_active:
            link.is_active = True
            link.save(update_fields=["is_active"])

        self.stdout.write(self.style.SUCCESS("Demo parent is ready."))
        self.stdout.write(f"School: {school.name} ({school.school_id})")
        self.stdout.write(f"Linked student: {enrollment.student.username}")
        self.stdout.write(f"Username: {DEMO_USERNAME}")
        self.stdout.write(f"Password: {DEMO_PASSWORD}")
        self.stdout.write(self.style.WARNING(
            "Development/demo credentials only. Do not deploy this account or password to production."
        ))
