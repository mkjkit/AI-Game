"""Parent-account matching and creation helpers for school imports."""

import secrets
import string

from .models import ParentStudentLink, SchoolMembership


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

