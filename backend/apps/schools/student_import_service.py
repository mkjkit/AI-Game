"""Business logic for importing students and linking parent accounts from CSV files."""

import csv
import io
import secrets
import string

from django.contrib.auth import get_user_model
from django.db import transaction

from .models import (
    AcademicSession,
    ClassSection,
    ParentStudentLink,
    School,
    SchoolClass,
    SchoolMembership,
    StudentEnrollment,
)


REQUIRED_COLUMNS = (
    "admission_id",
    "academic_session",
    "class",
    "section",
    "student_first_name",
    "parent_name",
    "parent_phone",
)


class StudentCSVImportError(Exception):
    """A CSV-level validation error suitable for an HTTP 400 response."""

    def __init__(self, detail, extra=None):
        super().__init__(detail)
        self.detail = detail
        self.extra = extra or {}


def generate_temporary_password():
    alphabet = string.ascii_letters + string.digits + "!@#$%&*"
    return "".join(secrets.choice(alphabet) for _ in range(16))


def _normalize_row(row):
    return {
        (key or "").strip().lower(): (value or "").strip()
        for key, value in row.items()
        if key is not None
    }


def _find_parent_for_phone(school, parent_phone):
    links = ParentStudentLink.objects.filter(
        school=school
    ).select_related("parent")

    for link in links:
        linked_phone = "".join(
            character
            for character in (link.parent_phone or "")
            if character.isdigit()
        )
        if linked_phone == parent_phone:
            return link.parent

    return None


def _create_or_get_parent(
    User, school, parent_name, parent_email, parent_phone
):
    parent = _find_parent_for_phone(school, parent_phone)
    parent_created = False
    parent_password = None

    if parent:
        if parent.role != User.Role.PARENT:
            raise ValueError(
                "This phone number is linked to a non-parent account."
            )
    else:
        parent_password = generate_temporary_password()
        names = parent_name.split(maxsplit=1)
        username_base = f"parent_{parent_phone[-10:]}"
        parent_username = username_base

        while User.objects.filter(
            username__iexact=parent_username
        ).exists():
            parent_username = f"{username_base}_{secrets.token_hex(3)}"

        parent = User.objects.create_user(
            username=parent_username,
            email=parent_email,
            first_name=names[0],
            last_name=names[1] if len(names) > 1 else "",
            password=parent_password,
            role=User.Role.PARENT,
        )
        parent_created = True

    SchoolMembership.objects.get_or_create(
        school=school,
        user=parent,
        defaults={
            "role": SchoolMembership.Role.PARENT,
            "is_active": True,
        },
    )
    return parent, parent_created, parent_password


def _get_enrollment_context(school, row):
    admission_id = row.get("admission_id", "")
    session_name = row.get("academic_session", "")
    class_name = row.get("class", "")
    section_name = row.get("section", "")

    if not all((admission_id, session_name, class_name, section_name)):
        raise ValueError("One or more required fields are empty.")

    session = AcademicSession.objects.filter(
        school=school,
        name__iexact=session_name,
        is_active=True,
    ).first()
    if not session:
        raise ValueError(
            f"Active academic session '{session_name}' was not found."
        )

    school_class = SchoolClass.objects.filter(
        school=school,
        academic_session=session,
        name__iexact=class_name,
        is_active=True,
    ).first()
    if not school_class:
        raise ValueError(
            f"Class '{class_name}' was not found in session '{session_name}'."
        )

    section = ClassSection.objects.filter(
        school_class=school_class,
        name__iexact=section_name,
        is_active=True,
    ).first()
    if not section:
        raise ValueError(
            f"Section '{section_name}' was not found in class '{class_name}'."
        )

    if StudentEnrollment.objects.filter(
        school=school,
        academic_session=session,
        admission_id__iexact=admission_id,
    ).exists():
        raise ValueError(
            f"Admission ID '{admission_id}' already exists in this session."
        )

    return admission_id, session, school_class, section


def _import_student_row(User, school, row):
    admission_id, session, school_class, section = (
        _get_enrollment_context(school, row)
    )
    student_email = row.get("student_email", "").lower()
    first_name = row.get("student_first_name", "")
    last_name = row.get("student_last_name", "")
    parent_name = row.get("parent_name", "")
    parent_email = row.get("parent_email", "").lower()
    parent_phone = "".join(
        character for character in row.get("parent_phone", "")
        if character.isdigit()
    )
    relationship = row.get("relationship", "GUARDIAN").upper()

    if not all((first_name, parent_name, parent_phone)):
        raise ValueError("One or more required fields are empty.")

    username = f"user-{admission_id}"
    if User.objects.filter(username__iexact=username).exists():
        raise ValueError(f"Username '{username}' already exists.")

    if student_email and User.objects.filter(
        email__iexact=student_email
    ).exists():
        raise ValueError(
            f"Student email '{student_email}' already exists."
        )

    if relationship not in ParentStudentLink.Relationship.values:
        relationship = "GUARDIAN"

    with transaction.atomic():
        student_password = generate_temporary_password()
        student = User.objects.create_user(
            username=username,
            email=student_email,
            first_name=first_name,
            last_name=last_name,
            password=student_password,
            role=User.Role.STUDENT,
        )
        SchoolMembership.objects.create(
            school=school,
            user=student,
            role=SchoolMembership.Role.STUDENT,
            is_active=True,
        )
        StudentEnrollment.objects.create(
            school=school,
            student=student,
            academic_session=session,
            school_class=school_class,
            section=section,
            admission_id=admission_id,
            status=StudentEnrollment.Status.ACTIVE,
        )

        parent, parent_created, parent_password = _create_or_get_parent(
            User, school, parent_name, parent_email, parent_phone
        )
        ParentStudentLink.objects.get_or_create(
            school=school,
            parent=parent,
            student=student,
            defaults={
                "relationship": relationship,
                "parent_phone": parent_phone,
                "is_active": True,
            },
        )

    return {
        "credential": {
            "admission_id": admission_id,
            "student_username": student.username,
            "student_temporary_password": student_password,
            "parent_username": parent.username if parent_created else None,
            "parent_temporary_password": parent_password,
            "parent_email": parent.email,
            "parent_account_created": parent_created,
        },
        "result": {
            "row": None,
            "status": "SUCCESS",
            "admission_id": admission_id,
            "student_username": student.username,
            "academic_session": session.name,
            "class": school_class.name,
            "section": section.name,
            "parent_email": parent.email,
        },
    }


def import_students_from_csv(school, uploaded_file):
    """Validate a CSV and import each student, enrollment and parent link."""
    try:
        content = uploaded_file.read().decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(content))
    except (UnicodeDecodeError, csv.Error) as exc:
        raise StudentCSVImportError(
            "Unable to read CSV. Please save it as UTF-8 CSV."
        ) from exc

    if not reader.fieldnames:
        raise StudentCSVImportError("CSV file has no header row.")

    reader.fieldnames = [
        (field or "").strip().lower()
        for field in reader.fieldnames
    ]
    missing = [
        column for column in REQUIRED_COLUMNS
        if column not in reader.fieldnames
    ]
    if missing:
        raise StudentCSVImportError(
            "Missing required columns.",
            extra={"columns": missing},
        )

    User = get_user_model()
    results = []
    credentials = []
    successful = 0
    failed = 0

    for row_number, raw_row in enumerate(reader, start=2):
        row = _normalize_row(raw_row)
        try:
            imported = _import_student_row(User, school, row)
            successful += 1
            imported["result"]["row"] = row_number
            credentials.append(imported["credential"])
            results.append(imported["result"])
        except Exception as exc:
            failed += 1
            results.append({
                "row": row_number,
                "status": "FAILED",
                "error": str(exc),
            })

    return {
        "message": "CSV import completed.",
        "school": school.name,
        "total_rows": successful + failed,
        "successful": successful,
        "failed": failed,
        "results": results,
        "credentials": credentials,
    }
