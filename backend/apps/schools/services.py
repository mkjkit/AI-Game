
from django.db import transaction
from django.core.exceptions import ValidationError

from .models import School


@transaction.atomic
def register_school(validated_data, created_by=None):
    school = School.objects.create(
        **validated_data,
        created_by=created_by,
        status=School.Status.PENDING,
    )
    return school


@transaction.atomic
def update_school_status(school, new_status):
    if school.status != School.Status.PENDING:
        raise ValidationError(
            "Only pending school registrations can be approved or rejected."
        )

    school.status = new_status
    school.save(update_fields=["status", "updated_at"])

    return school
