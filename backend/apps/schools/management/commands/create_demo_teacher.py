from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth import get_user_model
from django.db import transaction

from apps.schools.models import (
    School,
    SchoolMembership,
    AcademicSession,
    SchoolClass,
    TeacherAssignment,
)


DEMO_USERNAME = "demo_teacher"
DEMO_EMAIL = "demo.teacher@example.test"
DEMO_PASSWORD = "TeacherDemo@2026!"


class Command(BaseCommand):
    help = "Create or reset a local demo teacher account for dashboard verification."

    def add_arguments(self, parser):
        parser.add_argument(
            "--school-id",
            dest="school_id",
            help="School database ID or school code. Defaults to the first approved school.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        User = get_user_model()
        school_id = options.get("school_id")

        schools = School.objects.filter(status=School.Status.APPROVED)
        if school_id:
            school = schools.filter(school_id=school_id).first()
            if not school:
                school = schools.filter(pk=school_id).first()
        else:
            school = schools.order_by("id").first()

        if not school:
            raise CommandError(
                "No approved school was found. Approve/register a school first, "
                "then rerun this command with --school-id if needed."
            )

        teacher = User.objects.filter(username=DEMO_USERNAME).first()
        if teacher and teacher.role != User.Role.TEACHER:
            raise CommandError(
                f"Username '{DEMO_USERNAME}' already exists with role {teacher.role}. "
                "Choose another username or resolve the existing account first."
            )

        if teacher is None:
            teacher = User(
                username=DEMO_USERNAME,
                email=DEMO_EMAIL,
                first_name="Demo",
                last_name="Teacher",
                role=User.Role.TEACHER,
                is_active=True,
            )
        else:
            teacher.email = DEMO_EMAIL
            teacher.first_name = "Demo"
            teacher.last_name = "Teacher"
            teacher.is_active = True
            teacher.role = User.Role.TEACHER

        teacher.set_password(DEMO_PASSWORD)
        teacher.save()

        membership, _ = SchoolMembership.objects.get_or_create(
            school=school,
            user=teacher,
            defaults={
                "role": SchoolMembership.Role.TEACHER,
                "is_active": True,
            },
        )
        if membership.role != SchoolMembership.Role.TEACHER:
            raise CommandError("Existing school membership has a conflicting role.")
        if not membership.is_active:
            membership.is_active = True
            membership.save(update_fields=["is_active"])

        session = AcademicSession.objects.filter(
            school=school,
            is_active=True,
        ).order_by("-start_date").first()

        assignment = None
        if session:
            school_class = SchoolClass.objects.filter(
                school=school,
                academic_session=session,
                is_active=True,
            ).order_by("grade_level").first()

            if school_class:
                assignment, _ = TeacherAssignment.objects.get_or_create(
                    school=school,
                    teacher=teacher,
                    academic_session=session,
                    school_class=school_class,
                    section=None,
                    subject_name="Python Programming",
                    defaults={"is_active": True},
                )
                if not assignment.is_active:
                    assignment.is_active = True
                    assignment.save(update_fields=["is_active"])

        self.stdout.write(self.style.SUCCESS("Demo teacher is ready."))
        self.stdout.write(f"School: {school.name} ({school.school_id})")
        self.stdout.write(f"Username: {DEMO_USERNAME}")
        self.stdout.write(f"Password: {DEMO_PASSWORD}")
        if assignment:
            self.stdout.write(
                f"Assignment: {assignment.school_class.name} / "
                f"{assignment.subject_name} ({session.name})"
            )
        else:
            self.stdout.write(
                self.style.WARNING(
                    "No active class/session assignment was available. "
                    "Login will work, but the dashboard will show no assigned classes."
                )
            )
        self.stdout.write(
            self.style.WARNING(
                "Development/demo credentials only. Do not deploy this account "
                "or password to production."
            )
        )
