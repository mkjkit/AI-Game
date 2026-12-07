
from django.core.exceptions import ValidationError as DjangoValidationError
from django.shortcuts import get_object_or_404


from django.db import transaction
from django.db.models import Count, Q, Avg, Max
from django.contrib.auth import get_user_model

from .models import School, SchoolMembership, ParentStudentLink
from rest_framework import status

from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    School, 
    SchoolMembership, 
    AcademicSession,
    SchoolClass,
    ClassSection,
    StudentEnrollment,
    TeacherAssignment,)
from .serializers import (
    SchoolRegistrationSerializer,
    SchoolSerializer,
    SchoolApprovalSerializer,
    AcademicSessionSerializer,
    SchoolClassSerializer,
    ClassSectionSerializer,
    StudentEnrollmentSerializer,
    TeacherAssignmentSerializer,
)
from .permissions import IsPlatformAdmin, is_platform_admin
from .services import register_school, update_school_status

from django.contrib.auth import get_user_model
from django.db import transaction
from django.shortcuts import get_object_or_404

from django.contrib.auth import get_user_model
from django.db import transaction
from .models import School, SchoolMembership
from .serializers import TeacherCreateSerializer


from .permissions import IsPlatformAdmin
from .serializers import SchoolAdminCreateSerializer

class SchoolRegistrationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SchoolRegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        created_by = (
            request.user if request.user.is_authenticated else None
        )

        school = register_school(
            serializer.validated_data,
            created_by=created_by,
        )

        return Response(
            {
                "success": True,
                "message": "School registration submitted for approval.",
                "data": SchoolSerializer(school).data,
            },
            status=status.HTTP_201_CREATED,
        )


class SchoolListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if is_platform_admin(request.user):
            schools = School.objects.all()
        else:
            school_ids = SchoolMembership.objects.filter(
                user=request.user,
                is_active=True,
                role=SchoolMembership.Role.SCHOOL_ADMIN,
            ).values_list("school_id", flat=True)

            schools = School.objects.filter(id__in=school_ids)

        schools = schools.annotate(
            teacher_count=Count(
                "memberships__user",
                filter=Q(
                    memberships__role=SchoolMembership.Role.TEACHER,
                    memberships__is_active=True,
                    memberships__user__is_active=True,
                ),
                distinct=True,
            ),
            student_count=Count(
                "memberships__user",
                filter=Q(
                    memberships__role=SchoolMembership.Role.STUDENT,
                    memberships__is_active=True,
                    memberships__user__is_active=True,
                ),
                distinct=True,
            ),
        ).order_by("name")

        serializer = SchoolSerializer(schools, many=True)

        return Response({
            "success": True,
            "data": serializer.data,
        })


class SchoolDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        if is_platform_admin(request.user):
            school = get_object_or_404(School, pk=pk)
        else:
            membership = SchoolMembership.objects.filter(
                school_id=pk,
                user=request.user,
                is_active=True,
                role=SchoolMembership.Role.SCHOOL_ADMIN,
            ).select_related("school").first()

            if not membership:
                return Response(
                    {
                        "success": False,
                        "message": "You do not have access to this school.",
                    },
                    status=status.HTTP_403_FORBIDDEN,
                )

            school = membership.school

        return Response({
            "success": True,
            "data": SchoolSerializer(school).data,
        })


class SchoolAdminDetailsView(APIView):
    permission_classes = [IsAuthenticated, IsPlatformAdmin]

    def get(self, request, pk):
        school = get_object_or_404(School, pk=pk)
        memberships = SchoolMembership.objects.filter(
            school=school,
            role=SchoolMembership.Role.SCHOOL_ADMIN,
        ).select_related("user").order_by("-is_active", "created_at")

        admins = [
            {
                "id": membership.user_id,
                "username": membership.user.username,
                "first_name": membership.user.first_name,
                "last_name": membership.user.last_name,
                "email": membership.user.email,
                "role": membership.user.role,
                "is_active": membership.user.is_active,
                "date_joined": membership.user.date_joined,
                "last_login": membership.user.last_login,
                "membership_is_active": membership.is_active,
                "linked_at": membership.created_at,
            }
            for membership in memberships
        ]
        return Response({
            "success": True,
            "school": SchoolSerializer(school).data,
            "school_admins": admins,
        })


class SchoolApprovalView(APIView):
    permission_classes = [IsAuthenticated, IsPlatformAdmin]

    def post(self, request, pk):
        school = get_object_or_404(School, pk=pk)

        serializer = SchoolApprovalSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            school = update_school_status(
                school,
                serializer.validated_data["status"],
            )
        except DjangoValidationError as exc:
            return Response(
                {
                    "success": False,
                    "message": str(exc),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({
            "success": True,
            "message": f"School status updated to {school.status}.",
            "data": SchoolSerializer(school).data,
        })



class SchoolAdminCreateView(APIView):
    permission_classes = [IsAuthenticated, IsPlatformAdmin]

    def post(self, request, pk):
        school = get_object_or_404(School, pk=pk)

        if school.status != School.Status.APPROVED:
            return Response(
                {"detail": "Only approved schools can have a School Admin."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if school.memberships.filter(role=SchoolMembership.Role.SCHOOL_ADMIN).exists():
            return Response(
                {"detail": "A School Admin is already linked to this school."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = SchoolAdminCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        User = get_user_model()

        with transaction.atomic():
            user = User.objects.create_user(
                username=data["username"],
                email=data["email"],
                first_name=data["first_name"],
                last_name=data.get("last_name", ""),
                password=data["temporary_password"],
                role=User.Role.SCHOOL_ADMIN,
            )

            SchoolMembership.objects.create(
                school=school,
                user=user,
                role=SchoolMembership.Role.SCHOOL_ADMIN,
                is_active=True,
            )

        return Response(
            {
                "message": "School Admin account created successfully.",
                "school_id": school.school_id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
            },
            status=status.HTTP_201_CREATED
        )
class TeacherCreateView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        User = get_user_model()

        # Only School Admin can view teachers.
        if request.user.role != User.Role.SCHOOL_ADMIN:
            return Response(
                {"detail": "Only School Admin can view teachers."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Identify the approved school linked to this admin.
        memberships = SchoolMembership.objects.filter(
            user=request.user,
            role=SchoolMembership.Role.SCHOOL_ADMIN,
            is_active=True,
            school__status=School.Status.APPROVED
        )

        if memberships.count() == 0:
            return Response(
                {"detail": "No active approved school is linked to this account."},
                status=status.HTTP_403_FORBIDDEN
            )

        if memberships.count() > 1:
            return Response(
                {"detail": "This admin is linked to multiple schools."},
                status=status.HTTP_400_BAD_REQUEST
            )

        school = memberships.first().school

        teacher_memberships = SchoolMembership.objects.filter(
            school=school,
            role=SchoolMembership.Role.TEACHER,
            is_active=True,
            user__is_active=True
        ).select_related("user").order_by(
            "user__first_name",
            "user__last_name"
        )

        teachers = [
            {
                "id": membership.user.id,
                "username": membership.user.username,
                "first_name": membership.user.first_name,
                "last_name": membership.user.last_name,
                "email": membership.user.email,
                "role": membership.user.role,
            }
            for membership in teacher_memberships
        ]

        return Response({
            "school": {
                "school_id": school.school_id,
                "name": school.name,
            },
            "count": len(teachers),
            "teachers": teachers,
        }, status=status.HTTP_200_OK)
    def post(self, request):
        User = get_user_model()

        # Only School Admin accounts can register teachers.
        if request.user.role != User.Role.SCHOOL_ADMIN:
            return Response(
                {"detail": "Only School Admin can register teachers."},
                status=status.HTTP_403_FORBIDDEN
            )

        # Derive the school from the logged-in admin's membership.
        memberships = SchoolMembership.objects.filter(
            user=request.user,
            role=SchoolMembership.Role.SCHOOL_ADMIN,
            is_active=True,
            school__status=School.Status.APPROVED
        )

        if memberships.count() == 0:
            return Response(
                {"detail": "No active approved school is linked to this account."},
                status=status.HTTP_403_FORBIDDEN
            )

        if memberships.count() > 1:
            return Response(
                {"detail": "This admin is linked to multiple schools. School selection must be configured."},
                status=status.HTTP_400_BAD_REQUEST
            )

        school = memberships.first().school

        serializer = TeacherCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        with transaction.atomic():
            teacher = User.objects.create_user(
                username=data["username"],
                email=data["email"],
                first_name=data["first_name"],
                last_name=data.get("last_name", ""),
                password=data["temporary_password"],
                role=User.Role.TEACHER,
            )

            SchoolMembership.objects.create(
                school=school,
                user=teacher,
                role=SchoolMembership.Role.TEACHER,
                is_active=True,
            )

        return Response(
            {
                "message": "Teacher registered successfully.",
                "teacher": {
                    "username": teacher.username,
                    "email": teacher.email,
                    "first_name": teacher.first_name,
                    "last_name": teacher.last_name,
                    "role": teacher.role,
                },
                "school": {
                    "school_id": school.school_id,
                    "name": school.name,
                },
            },
            status=status.HTTP_201_CREATED
        )

def get_school_for_admin(user):
    if not user.is_authenticated or user.role != "SCHOOL_ADMIN":
        return None

    memberships = SchoolMembership.objects.filter(
        user=user,
        role=SchoolMembership.Role.SCHOOL_ADMIN,
        is_active=True,
        school__status=School.Status.APPROVED,
    )

    if memberships.count() != 1:
        return None

    return memberships.first().school
class AcademicSessionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        sessions = AcademicSession.objects.filter(school=school)

        return Response(AcademicSessionSerializer(sessions, many=True).data)

    def post(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = AcademicSessionSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            if serializer.validated_data.get("is_active", False):
                AcademicSession.objects.filter(
                    school=school,
                    is_active=True
                ).update(is_active=False)

            session = serializer.save(school=school)

        return Response(
            AcademicSessionSerializer(session).data,
            status=status.HTTP_201_CREATED
        )
class AcademicSessionActivateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        with transaction.atomic():
            session = get_object_or_404(
                AcademicSession.objects.select_for_update(),
                pk=pk,
                school=school
            )

            AcademicSession.objects.filter(
                school=school,
                is_active=True
            ).exclude(pk=session.pk).update(is_active=False)

            session.is_active = True
            session.save(update_fields=["is_active"])

        return Response({
            "message": "Academic session activated.",
            "session": AcademicSessionSerializer(session).data
        })

class SchoolClassView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        classes = SchoolClass.objects.filter(
            school=school
        ).select_related("academic_session")

        session_id = request.query_params.get("session")

        if session_id:
            classes = classes.filter(academic_session_id=session_id)

        return Response(
            SchoolClassSerializer(classes, many=True, context={"school": school}).data
        )

    def post(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = SchoolClassSerializer(
            data=request.data,
            context={"school": school}
        )
        serializer.is_valid(raise_exception=True)

        school_class = serializer.save(school=school)

        return Response(
            SchoolClassSerializer(
                school_class,
                context={"school": school}
            ).data,
            status=status.HTTP_201_CREATED
        )

class ClassSectionView(APIView):
    permission_classes = [IsAuthenticated]

    def get_class(self, request, class_id):
        school = get_school_for_admin(request.user)

        if not school:
            return None, None

        school_class = get_object_or_404(
            SchoolClass,
            pk=class_id,
            school=school
        )

        return school, school_class

    def get(self, request, class_id):
        school, school_class = self.get_class(request, class_id)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        sections = ClassSection.objects.filter(
            school_class=school_class
        )

        return Response(ClassSectionSerializer(sections, many=True).data)

    def post(self, request, class_id):
        school, school_class = self.get_class(request, class_id)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = ClassSectionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        section = serializer.save(school_class=school_class)

        return Response(
            ClassSectionSerializer(section).data,
            status=status.HTTP_201_CREATED
        )

class StudentEnrollmentView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        enrollments = StudentEnrollment.objects.filter(
            school=school
        ).select_related(
            "student", "academic_session", "school_class", "section"
        )

        session_id = request.query_params.get("session")
        class_id = request.query_params.get("class_id")

        if session_id:
            enrollments = enrollments.filter(
                academic_session_id=session_id
            )

        if class_id:
            enrollments = enrollments.filter(
                school_class_id=class_id
            )

        return Response(
            StudentEnrollmentSerializer(
                enrollments,
                many=True,
                context={"school": school}
            ).data
        )

    def post(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = StudentEnrollmentSerializer(
            data=request.data,
            context={"school": school}
        )
        serializer.is_valid(raise_exception=True)

        enrollment = serializer.save(school=school)

        return Response(
            StudentEnrollmentSerializer(
                enrollment,
                context={"school": school}
            ).data,
            status=status.HTTP_201_CREATED
        )
class TeacherAssignmentView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        assignments = TeacherAssignment.objects.filter(
            school=school
        ).select_related(
            "teacher", "academic_session", "school_class", "section"
        )

        session_id = request.query_params.get("session")
        teacher_id = request.query_params.get("teacher_id")
        class_id = request.query_params.get("class_id")

        if session_id:
            assignments = assignments.filter(
                academic_session_id=session_id
            )

        if teacher_id:
            assignments = assignments.filter(teacher_id=teacher_id)

        if class_id:
            assignments = assignments.filter(school_class_id=class_id)

        return Response(
            TeacherAssignmentSerializer(
                assignments,
                many=True,
                context={"school": school}
            ).data
        )

    def post(self, request):
        school = get_school_for_admin(request.user)

        if not school:
            return Response(
                {"detail": "School Admin access required."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = TeacherAssignmentSerializer(
            data=request.data,
            context={"school": school}
        )
        serializer.is_valid(raise_exception=True)

        assignment = serializer.save(school=school)

        return Response(
            TeacherAssignmentSerializer(
                assignment,
                context={"school": school}
            ).data,
            status=status.HTTP_201_CREATED
        )




class TeacherDashboardView(APIView):
    """Teacher-scoped overview of assigned classes and enrolled learners."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        User = get_user_model()
        if request.user.role != User.Role.TEACHER:
            return Response({"detail": "Teacher access required."}, status=status.HTTP_403_FORBIDDEN)

        assignments = TeacherAssignment.objects.filter(
            teacher=request.user,
            is_active=True,
            school__status=School.Status.APPROVED,
        ).select_related(
            "school", "academic_session", "school_class", "section"
        ).order_by("academic_session__start_date", "school_class__grade_level", "subject_name")

        from apps.learning_content.models import GameAttempt

        assignment_rows = []
        all_student_ids = set()
        enrollment_scope = Q(pk__in=[])
        for assignment in assignments:
            enrollments = StudentEnrollment.objects.filter(
                school=assignment.school,
                academic_session=assignment.academic_session,
                school_class=assignment.school_class,
                status=StudentEnrollment.Status.ACTIVE,
                student__is_active=True,
            ).select_related("student", "section")
            if assignment.section_id:
                enrollments = enrollments.filter(section_id=assignment.section_id)

            student_ids = list(enrollments.values_list("student_id", flat=True))
            all_student_ids.update(student_ids)
            scope = Q(school=assignment.school, academic_session=assignment.academic_session, school_class=assignment.school_class, status=StudentEnrollment.Status.ACTIVE)
            if assignment.section_id:
                scope &= Q(section_id=assignment.section_id)
            enrollment_scope |= scope
            attempts = GameAttempt.objects.filter(
                student_id__in=student_ids,
                school=assignment.school,
                academic_session=assignment.academic_session,
                school_class=assignment.school_class,
                status=GameAttempt.Status.COMPLETED,
            )
            if assignment.section_id:
                attempts = attempts.filter(section_id=assignment.section_id)
            attempt_stats = attempts.aggregate(
                attempts=Count("id"),
                average_score=Avg("score"),
                average_max_score=Avg("max_score"),
            )
            average_percentage = (
                (attempt_stats["average_score"] or 0) * 100.0 / attempt_stats["average_max_score"]
                if attempt_stats["average_max_score"] else 0
            )
            assignment_rows.append({
                "assignment_id": assignment.id,
                "school_id": assignment.school.school_id,
                "school_name": assignment.school.name,
                "academic_session": assignment.academic_session.name,
                "class_name": assignment.school_class.name,
                "grade_level": assignment.school_class.grade_level,
                "section": assignment.section.name if assignment.section_id else "All sections",
                "subject_name": assignment.subject_name,
                "student_count": len(student_ids),
                "completed_game_attempts": attempt_stats["attempts"] or 0,
                "average_score": round(attempt_stats["average_score"] or 0, 2),
                "average_percentage": round(average_percentage, 2),
            })

        students = []
        if all_student_ids:
            student_enrollments = StudentEnrollment.objects.filter(
                student_id__in=all_student_ids,
            ).filter(enrollment_scope).select_related(
                "student", "school", "academic_session", "school_class", "section"
            ).order_by(
                "school_class__grade_level", "section__name", "student__first_name"
            )
            seen = set()
            for enrollment in student_enrollments:
                enrollment_key = (
                    enrollment.student_id, enrollment.school_id,
                    enrollment.academic_session_id, enrollment.school_class_id,
                    enrollment.section_id,
                )
                if enrollment_key in seen:
                    continue
                seen.add(enrollment_key)
                attempts = GameAttempt.objects.filter(
                    student_id=enrollment.student_id, school=enrollment.school,
                    academic_session=enrollment.academic_session,
                    school_class=enrollment.school_class, section=enrollment.section,
                    status=GameAttempt.Status.COMPLETED,
                )
                aggregate = attempts.aggregate(
                    total=Count("id"),
                    average_score=Avg("score"),
                    average_max_score=Avg("max_score"),
                    best=Max("score"),
                )
                average_percentage = (
                    aggregate["average_score"] * 100.0 / aggregate["average_max_score"]
                    if aggregate["average_max_score"] else 0
                )
                students.append({
                    "student_id": enrollment.student_id,
                    "school_id": enrollment.school.school_id,
                    "school_name": enrollment.school.name,
                    "academic_session": enrollment.academic_session.name,
                    "first_name": enrollment.student.first_name,
                    "last_name": enrollment.student.last_name,
                    "username": enrollment.student.username,
                    "class_name": enrollment.school_class.name,
                    "section": enrollment.section.name,
                    "attempt_count": aggregate["total"] or 0,
                    "average_percentage": round(average_percentage, 2),
                    "best_score": aggregate["best"] or 0,
                })

        total_attempts = sum(row["completed_game_attempts"] for row in assignment_rows)
        return Response({
            "teacher": {
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
                "username": request.user.username,
            },
            "summary": {
                "assigned_classes": len(assignment_rows),
                "students": len(all_student_ids),
                "completed_game_attempts": total_attempts,
            },
            "assignments": assignment_rows,
            "students": students,
        })


class ParentDashboardView(APIView):
    """Return learning information only for children linked to the signed-in parent."""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        User = get_user_model()
        if request.user.role != User.Role.PARENT:
            return Response(
                {"detail": "Parent access required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        from apps.learning_content.models import GameAttempt

        links = ParentStudentLink.objects.filter(
            parent=request.user,
            is_active=True,
            student__is_active=True,
            school__status=School.Status.APPROVED,
        ).select_related(
            "school", "student"
        ).order_by("student__first_name", "student__last_name")

        children = []
        recent_attempts = []
        total_attempts = 0
        total_completed = 0

        for link in links:
            attempts = GameAttempt.objects.filter(student=link.student, school=link.school)
            completed = attempts.filter(status=GameAttempt.Status.COMPLETED)
            stats = completed.aggregate(
                count=Count("id"),
                average_score=Avg("score"),
                average_max_score=Avg("max_score"),
            )
            average_percentage = (
                stats["average_score"] * 100.0 / stats["average_max_score"]
                if stats["average_max_score"] else 0
            )
            enrollment = StudentEnrollment.objects.filter(
                school=link.school,
                student=link.student,
                status=StudentEnrollment.Status.ACTIVE,
            ).select_related("school_class", "section", "academic_session").order_by(
                "-academic_session__start_date"
            ).first()

            child_attempts = list(
                completed.select_related("game").order_by("-completed_at", "-id")[:5]
            )
            for attempt in child_attempts:
                recent_attempts.append({
                    "student_name": " ".join(
                        part for part in [link.student.first_name, link.student.last_name]
                        if part
                    ) or link.student.username,
                    "school_id": link.school.school_id,
                    "school_name": link.school.name,
                    "game_title": attempt.game.title,
                    "score": attempt.score,
                    "max_score": attempt.max_score,
                    "percentage": round(
                        attempt.score * 100.0 / attempt.max_score, 1
                    ) if attempt.max_score else 0,
                    "completed_at": attempt.completed_at.isoformat() if attempt.completed_at else None,
                })

            child_total = attempts.count()
            total_attempts += child_total
            total_completed += stats["count"] or 0
            children.append({
                "student_id": link.student_id,
                "name": " ".join(
                    part for part in [link.student.first_name, link.student.last_name]
                    if part
                ) or link.student.username,
                "username": link.student.username,
                "relationship": link.relationship,
                "school_id": link.school.school_id,
                "school": link.school.name,
                "class_name": enrollment.school_class.name if enrollment else "Not enrolled",
                "section": enrollment.section.name if enrollment else "",
                "academic_session": enrollment.academic_session.name if enrollment else "",
                "total_attempts": child_total,
                "completed_attempts": stats["count"] or 0,
                "average_percentage": round(average_percentage, 1),
            })

        recent_attempts.sort(
            key=lambda item: item["completed_at"] or "",
            reverse=True,
        )
        return Response({
            "parent": {
                "name": " ".join(
                    part for part in [request.user.first_name, request.user.last_name]
                    if part
                ) or request.user.username,
                "username": request.user.username,
            },
            "summary": {
                "children": len(children),
                "total_attempts": total_attempts,
                "completed_attempts": total_completed,
            },
            "children": children,
            "recent_activity": recent_attempts[:10],
        })
