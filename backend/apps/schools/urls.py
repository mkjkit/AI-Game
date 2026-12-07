from django.urls import path
from .views import SchoolAdminCreateView, SchoolAdminDetailsView
from .views import TeacherCreateView, TeacherDashboardView, ParentDashboardView
from .student_import_views import StudentCSVImportView
from .views import (
    SchoolRegistrationView,
    SchoolListView,
    SchoolDetailView,
    SchoolApprovalView,
)
from .views import (
    AcademicSessionView,
    AcademicSessionActivateView,
    SchoolClassView,
    ClassSectionView,
    StudentEnrollmentView,
    TeacherAssignmentView,
)

urlpatterns = [
    path("register/", SchoolRegistrationView.as_view(), name="school-register"),
    path("<int:pk>/admin/", SchoolAdminCreateView.as_view(), name="school-admin-create"),
    path("<int:pk>/admin-details/", SchoolAdminDetailsView.as_view(), name="school-admin-details"),
    path("", SchoolListView.as_view(), name="school-list"),
    path("teachers/", TeacherCreateView.as_view(), name="teacher-create"),
    path("teacher-dashboard/", TeacherDashboardView.as_view(), name="teacher-dashboard"),
    path("parent-dashboard/", ParentDashboardView.as_view(), name="parent-dashboard"),
    path("<int:pk>/", SchoolDetailView.as_view(), name="school-detail"),
    path(
        "<int:pk>/approve/",
        SchoolApprovalView.as_view(),
        name="school-approve",
    ),
    path(
    "students/import-csv/",
    StudentCSVImportView.as_view(),
    name="student-csv-import"
    ),
    # Academic session management
    path(
    "academic-sessions/",
    AcademicSessionView.as_view(),
    name="academic-session-list-create",
    ),
    path(
    "academic-sessions/<int:pk>/activate/",
    AcademicSessionActivateView.as_view(),
    name="academic-session-activate",
    ),

# Class and section management
    path(
    "classes/",
    SchoolClassView.as_view(),
    name="school-class-list-create",
    ),
    path(
    "classes/<int:class_id>/sections/",
    ClassSectionView.as_view(),
    name="class-section-list-create",
    ),

# Student enrollment
    path(
    "enrollments/",
    StudentEnrollmentView.as_view(),
    name="student-enrollment-list-create",
    ),

# Teacher assignments
    path(
    "teacher-assignments/",
    TeacherAssignmentView.as_view(),
    name="teacher-assignment-list-create",
    ),
]
