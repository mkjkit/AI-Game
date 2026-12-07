"""HTTP endpoint for importing school students from a CSV upload."""

from django.contrib.auth import get_user_model

from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import School, SchoolMembership
from .student_import_service import (
    StudentCSVImportError,
    import_students_from_csv,
)


class StudentCSVImportView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    MAX_FILE_SIZE = 5 * 1024 * 1024

    def post(self, request):
        User = get_user_model()
        if request.user.role != User.Role.SCHOOL_ADMIN:
            return Response(
                {"detail": "Only School Admin can import students."},
                status=status.HTTP_403_FORBIDDEN,
            )

        memberships = SchoolMembership.objects.filter(
            user=request.user,
            role=SchoolMembership.Role.SCHOOL_ADMIN,
            is_active=True,
            school__status=School.Status.APPROVED,
        )
        if memberships.count() != 1:
            return Response(
                {
                    "detail": (
                        "Exactly one active approved school must be "
                        "linked to this account."
                    )
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        uploaded_file = request.FILES.get("file")
        if not uploaded_file:
            return Response(
                {"detail": "Please upload a CSV file using the file field."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if uploaded_file.size > self.MAX_FILE_SIZE:
            return Response(
                {"detail": "CSV file must be 5 MB or smaller."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not uploaded_file.name.lower().endswith(".csv"):
            return Response(
                {"detail": "Only CSV files are supported."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        school = memberships.first().school
        try:
            data = import_students_from_csv(school, uploaded_file)
        except StudentCSVImportError as exc:
            return Response(
                {"detail": exc.detail, **exc.extra},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(data, status=status.HTTP_200_OK)
