from django.contrib import admin
from .models import (
    School,
    SchoolMembership,
    ParentStudentLink,
    AcademicSession,
    SchoolClass,
    ClassSection,
    StudentEnrollment,
    TeacherAssignment,
)

@admin.register(School)
class SchoolAdmin(admin.ModelAdmin):
    list_display = (
        "school_id",
        "name",
        "city",
        "state",
        "status",
        "created_at",
    )

    list_filter = ("status", "state", "city")
    search_fields = ("school_id", "name", "email")
    readonly_fields = ("school_id", "created_at", "updated_at")


@admin.register(SchoolMembership)
class SchoolMembershipAdmin(admin.ModelAdmin):
    list_display = ("school", "user", "role", "is_active")
    list_filter = ("role", "is_active")
    search_fields = ("school__name", "user__username")
@admin.register(AcademicSession)
class AcademicSessionAdmin(admin.ModelAdmin):
    list_display = ("school", "name", "start_date", "end_date", "is_active")
    list_filter = ("school", "is_active")
    search_fields = ("school__name", "name")


@admin.register(SchoolClass)
class SchoolClassAdmin(admin.ModelAdmin):
    list_display = ("school", "academic_session", "name", "grade_level", "is_active")
    list_filter = ("school", "academic_session", "grade_level")
    search_fields = ("name", "school__name")


@admin.register(ClassSection)
class ClassSectionAdmin(admin.ModelAdmin):
    list_display = ("school_class", "name", "capacity", "is_active")
    list_filter = ("school_class", "is_active")


@admin.register(StudentEnrollment)
class StudentEnrollmentAdmin(admin.ModelAdmin):
    list_display = (
        "student", "school", "academic_session",
        "school_class", "section", "roll_number", "status"
    )
    list_filter = ("school", "academic_session", "school_class", "status")
    search_fields = ("student__username", "student__email", "roll_number")


@admin.register(TeacherAssignment)
class TeacherAssignmentAdmin(admin.ModelAdmin):
    list_display = (
        "teacher", "school", "academic_session",
        "school_class", "section", "subject_name", "is_active"
    )
    list_filter = ("school", "academic_session", "school_class", "subject_name")
    search_fields = ("teacher__username", "subject_name")
