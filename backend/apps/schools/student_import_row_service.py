"""Per-student validation and transactional creation for CSV imports."""

from django.contrib.auth import get_user_model
from django.db import transaction

from .models import (
    AcademicSession,
    ClassSection,
    ParentStudentLink,
    SchoolClass,
    SchoolMembership,
    StudentEnrollment,
)
from .student_import_parent_service import (
    _create_or_get_parent,
    generate_temporary_password,
)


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

