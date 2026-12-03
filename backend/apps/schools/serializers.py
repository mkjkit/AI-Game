
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import (
    School,
    AcademicSession,
    SchoolClass,
    ClassSection,
    StudentEnrollment,
    TeacherAssignment,
    SchoolMembership,
)
class SchoolRegistrationSerializer(serializers.ModelSerializer):
    class Meta:
        model = School
        fields = [
            "name",
            "email",
            "phone",
            "address",
            "city",
            "state",
            "postal_code",
            "country",
            "principal_name",
            "website",
            "registration_number",
        ]

    def validate_name(self, value):
        return value.strip()

    def validate_email(self, value):
        return value.strip().lower()


class SchoolSerializer(serializers.ModelSerializer):
    teacher_count = serializers.IntegerField(read_only=True, default=0)
    student_count = serializers.IntegerField(read_only=True, default=0)
    created_by_username = serializers.CharField(source="created_by.username", read_only=True, default="")

    class Meta:
        model = School
        fields = [
            "id",
            "school_id",
            "name",
            "email",
            "phone",
            "address",
            "city",
            "state",
            "postal_code",
            "country",
            "principal_name",
            "website",
            "registration_number",
            "status",
            "created_at",
            "updated_at",
            "created_by_username",
            "teacher_count",
            "student_count",
        ]
        read_only_fields = fields


class SchoolApprovalSerializer(serializers.Serializer):
    status = serializers.ChoiceField(
        choices=[
            School.Status.APPROVED,
            School.Status.REJECTED,
        ]
    )


class SchoolAdminCreateSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    temporary_password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False
    )

    def validate_username(self, value):
        from apps.accounts.models import User

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This username is already in use.")

        return value

    def validate_email(self, value):
        from apps.accounts.models import User

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("This email is already registered.")

        return value

    def validate_temporary_password(self, value):
        validate_password(value)
        return value


class TeacherCreateSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(
        max_length=150,
        required=False,
        allow_blank=True
    )
    temporary_password = serializers.CharField(
        write_only=True,
        min_length=8,
        trim_whitespace=False
    )

    def validate_username(self, value):
        from apps.accounts.models import User

        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already in use."
            )
        return value

    def validate_email(self, value):
        from apps.accounts.models import User

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def validate_temporary_password(self, value):
        validate_password(value)
        return value
class AcademicSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicSession
        fields = [
            "id",
            "name",
            "start_date",
            "end_date",
            "is_active",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        start = attrs.get("start_date")
        end = attrs.get("end_date")

        if start and end and end <= start:
            raise serializers.ValidationError(
                "End date must be after start date."
            )

        return attrs
class SchoolClassSerializer(serializers.ModelSerializer):
    class Meta:
        model = SchoolClass
        fields = [
            "id",
            "academic_session",
            "grade_level",
            "name",
            "is_active",
        ]
        read_only_fields = ["id"]

    def validate_academic_session(self, value):
        school = self.context["school"]

        if value.school_id != school.id:
            raise serializers.ValidationError(
                "Academic session does not belong to your school."
            )

        return value

    def validate(self, attrs):
        grade = attrs.get("grade_level")

        if grade is not None and not 1 <= grade <= 12:
            raise serializers.ValidationError(
                {"grade_level": "Grade must be between 1 and 12."}
            )

        return attrs
class ClassSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClassSection
        fields = [
            "id",
            "name",
            "capacity",
            "is_active",
        ]
        read_only_fields = ["id"]

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Section capacity must be at least 1."
            )
        return value
class StudentEnrollmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentEnrollment
        fields = [
            "id",
            "student",
            "academic_session",
            "school_class",
            "section",
            "roll_number",
            "admission_id",
            "roll_number",
            "status",
            "enrolled_at",
        ]
        read_only_fields = ["id", "enrolled_at"]

    def validate(self, attrs):
        school = self.context["school"]

        student = attrs.get(
            "student",
            getattr(self.instance, "student", None)
        )
        session = attrs.get(
            "academic_session",
            getattr(self.instance, "academic_session", None)
        )
        school_class = attrs.get(
            "school_class",
            getattr(self.instance, "school_class", None)
        )
        section = attrs.get(
            "section",
            getattr(self.instance, "section", None)
        )

        if student and not SchoolMembership.objects.filter(
            school=school,
            user=student,
            role=SchoolMembership.Role.STUDENT,
            is_active=True,
        ).exists():
            raise serializers.ValidationError(
                {"student": "Student is not registered in your school."}
            )

        if session and session.school_id != school.id:
            raise serializers.ValidationError(
                {"academic_session": "Invalid academic session."}
            )

        if school_class:
            if school_class.school_id != school.id:
                raise serializers.ValidationError(
                    {"school_class": "Class belongs to another school."}
                )

            if session and school_class.academic_session_id != session.id:
                raise serializers.ValidationError(
                    {"school_class": "Class does not belong to this session."}
                )

        if section and school_class:
            if section.school_class_id != school_class.id:
                raise serializers.ValidationError(
                    {"section": "Section does not belong to this class."}
                )

        return attrs
class TeacherAssignmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = TeacherAssignment
        fields = [
            "id",
            "teacher",
            "academic_session",
            "school_class",
            "section",
            "subject_name",
            "is_active",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def validate(self, attrs):
        school = self.context["school"]

        teacher = attrs.get("teacher")
        academic_session = attrs.get("academic_session")
        school_class = attrs.get("school_class")
        section = attrs.get("section")
        subject_name = attrs.get("subject_name", "").strip()

        if not SchoolMembership.objects.filter(
            school=school,
            user=teacher,
            role=SchoolMembership.Role.TEACHER,
            is_active=True,
        ).exists():
            raise serializers.ValidationError(
                {"teacher": "This teacher is not an active member of this school."}
            )

        if academic_session.school_id != school.id:
            raise serializers.ValidationError(
                {"academic_session": "Invalid academic session for this school."}
            )

        if school_class.school_id != school.id:
            raise serializers.ValidationError(
                {"school_class": "Invalid class for this school."}
            )

        if school_class.academic_session_id != academic_session.id:
            raise serializers.ValidationError(
                {"school_class": "Class does not belong to the selected academic session."}
            )

        if section and section.school_class_id != school_class.id:
            raise serializers.ValidationError(
                {"section": "Section does not belong to the selected class."}
            )

        if not subject_name:
            raise serializers.ValidationError(
                {"subject_name": "Subject name is required."}
            )

        attrs["subject_name"] = subject_name
        return attrs
