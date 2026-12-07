import uuid

from django.conf import settings
from django.db import models


class School(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending Approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        SUSPENDED = "SUSPENDED", "Suspended"

    school_id = models.CharField(
        max_length=20,
        unique=True,
        editable=False,
        db_index=True,
    )

    name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)

    address = models.TextField(blank=True)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    postal_code = models.CharField(max_length=15)
    country = models.CharField(max_length=100, default="India")

    principal_name = models.CharField(max_length=150, blank=True)
    website = models.URLField(blank=True)
    registration_number = models.CharField(
        max_length=100,
        blank=True,
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="registered_schools",
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.school_id:
            self.school_id = f"SCH-{uuid.uuid4().hex[:12].upper()}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.name} ({self.school_id})"

    class Meta:
        ordering = ["name"]


class SchoolMembership(models.Model):

    class Role(models.TextChoices):
        SCHOOL_ADMIN = "SCHOOL_ADMIN", "School Admin"
        TEACHER = "TEACHER", "Teacher"
        STUDENT = "STUDENT", "Student"
        PARENT = "PARENT", "Parent"

    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="memberships",
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="school_memberships",
    )

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
    )

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["school", "user"],
                name="unique_school_user_membership",
            )
        ]
        indexes = [
            models.Index(fields=["user", "role", "is_active"], name="sm_user_role_active_idx"),
        ]

    def __str__(self):
        return f"{self.user} - {self.school} - {self.role}"
class ParentStudentLink(models.Model):

    class Relationship(models.TextChoices):
        FATHER = "FATHER", "Father"
        MOTHER = "MOTHER", "Mother"
        GUARDIAN = "GUARDIAN", "Guardian"
        OTHER = "OTHER", "Other"

    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="parent_student_links"
    )

    parent = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="children_links"
    )

    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="parent_links"
    )

    relationship = models.CharField(
        max_length=20,
        choices=Relationship.choices,
        default=Relationship.GUARDIAN
    )

    parent_phone = models.CharField(
        max_length=20,
        blank=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["school", "parent", "student"],
                name="unique_school_parent_student"
            )
        ]
        indexes = [
            models.Index(fields=["parent", "school", "is_active"], name="psl_parent_school_active_idx"),
        ]

    def __str__(self):
        return f"{self.parent} -> {self.student} ({self.school})"
class AcademicSession(models.Model):
    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="academic_sessions"
    )
    name = models.CharField(max_length=20)
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-start_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["school", "name"],
                name="unique_school_academic_session"
            )
        ]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.end_date <= self.start_date:
            raise ValidationError("End date must be after start date.")

    def __str__(self):
        return f"{self.school.name} - {self.name}"
class SchoolClass(models.Model):
    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="classes"
    )
    academic_session = models.ForeignKey(
        AcademicSession,
        on_delete=models.CASCADE,
        related_name="classes"
    )
    grade_level = models.PositiveSmallIntegerField()
    name = models.CharField(max_length=50)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["grade_level"]
        constraints = [
            models.UniqueConstraint(
                fields=["school", "academic_session", "grade_level"],
                name="unique_school_session_grade"
            )
        ]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.academic_session_id and self.school_id:
            if self.academic_session.school_id != self.school_id:
                raise ValidationError(
                    "Academic session must belong to the same school."
                )

    def __str__(self):
        return f"{self.name} - {self.academic_session.name}"
class ClassSection(models.Model):
    school_class = models.ForeignKey(
        SchoolClass,
        on_delete=models.CASCADE,
        related_name="sections"
    )
    name = models.CharField(max_length=20)
    capacity = models.PositiveIntegerField(default=40)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            models.UniqueConstraint(
                fields=["school_class", "name"],
                name="unique_class_section"
            )
        ]

    def __str__(self):
        return f"{self.school_class.name} - {self.name}"
class StudentEnrollment(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "ACTIVE", "Active"
        COMPLETED = "COMPLETED", "Completed"
        TRANSFERRED = "TRANSFERRED", "Transferred"
        WITHDRAWN = "WITHDRAWN", "Withdrawn"

    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="student_enrollments"
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="academic_enrollments"
    )
    academic_session = models.ForeignKey(
        AcademicSession,
        on_delete=models.CASCADE,
        related_name="student_enrollments"
    )
    school_class = models.ForeignKey(
        SchoolClass,
        on_delete=models.PROTECT,
        related_name="student_enrollments"
    )
    section = models.ForeignKey(
        ClassSection,
        on_delete=models.PROTECT,
        related_name="student_enrollments"
    )
    admission_id = models.CharField(
        max_length=50,
        db_index=True,
        blank=True,
        default="",
    )

    roll_number = models.CharField(
        max_length=30,
        blank=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ACTIVE
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["school", "academic_session", "student"],
                name="unique_student_school_session"
            )
        ]
        indexes = [
            models.Index(fields=["school", "academic_session", "status"]),
            models.Index(
                fields=["school", "academic_session", "school_class", "status"],
                name="se_school_session_class_idx",
            ),
            models.Index(
                fields=["student", "school", "academic_session"],
                name="se_student_school_session_idx",
            ),
        ]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.school_class_id and self.school_id:
            if self.school_class.school_id != self.school_id:
                raise ValidationError("Class belongs to another school.")

        if self.academic_session_id and self.school_id:
            if self.academic_session.school_id != self.school_id:
                raise ValidationError("Session belongs to another school.")

        if self.section_id and self.school_class_id:
            if self.section.school_class_id != self.school_class_id:
                raise ValidationError("Section does not belong to this class.")

    def __str__(self):
        return f"{self.student} - {self.school_class} - {self.section}"
class TeacherAssignment(models.Model):
    school = models.ForeignKey(
        School,
        on_delete=models.CASCADE,
        related_name="teacher_assignments"
    )
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="teaching_assignments"
    )
    academic_session = models.ForeignKey(
        AcademicSession,
        on_delete=models.CASCADE,
        related_name="teacher_assignments"
    )
    school_class = models.ForeignKey(
        SchoolClass,
        on_delete=models.CASCADE,
        related_name="teacher_assignments"
    )
    section = models.ForeignKey(
        ClassSection,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="teacher_assignments"
    )
    subject_name = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "school", "teacher", "academic_session",
                    "school_class", "section", "subject_name"
                ],
                name="unique_teacher_class_subject_assignment"
            )
        ]
        indexes = [
            models.Index(fields=["teacher", "is_active", "school"], name="ta_teacher_active_school_idx"),
            models.Index(
                fields=["school", "academic_session", "school_class", "is_active"],
                name="ta_school_session_class_idx",
            ),
        ]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.school_class_id and self.school_id:
            if self.school_class.school_id != self.school_id:
                raise ValidationError("Class belongs to another school.")

        if self.academic_session_id and self.school_id:
            if self.academic_session.school_id != self.school_id:
                raise ValidationError("Session belongs to another school.")

        if self.section_id and self.school_class_id:
            if self.section.school_class_id != self.school_class_id:
                raise ValidationError("Section does not belong to this class.")

    def __str__(self):
        return (
            f"{self.teacher} - {self.school_class} - "
            f"{self.subject_name}"
        )
