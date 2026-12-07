import re

from django.db.models import Prefetch
from rest_framework import viewsets
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.schools.models import School, StudentEnrollment
from .models import Chapter, Course, LearningArea, LearningMaterial, Topic
from .serializers import (
    ChapterSerializer,
    CourseSerializer,
    LearningAreaSerializer,
    LearningMaterialSerializer,
    TopicSerializer,
)


class IsPlatformAdminOrPublishedReadOnly(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return request.user.is_superuser or getattr(request.user, "role", None) == "SUPER_ADMIN"


class PublishedContentQuerysetMixin:
    permission_classes = [IsAuthenticated, IsPlatformAdminOrPublishedReadOnly]
    published_parent_filters = ()

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        is_admin = user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"
        if not is_admin:
            queryset = queryset.filter(published=True, archived=False)
            for relation in self.published_parent_filters:
                queryset = queryset.filter(**{f"{relation}__published": True, f"{relation}__archived": False})
        elif self.request.query_params.get("archived") != "true":
            queryset = queryset.filter(archived=False)
        parent = self.parent_filter
        parent_id = self.request.query_params.get(parent) if parent else None
        if parent_id:
            queryset = queryset.filter(**{parent: parent_id})
        return queryset


class LearningAreaViewSet(PublishedContentQuerysetMixin, viewsets.ModelViewSet):
    queryset = LearningArea.objects.all()
    serializer_class = LearningAreaSerializer
    parent_filter = None


class CourseViewSet(PublishedContentQuerysetMixin, viewsets.ModelViewSet):
    queryset = Course.objects.select_related("learning_area")
    serializer_class = CourseSerializer
    parent_filter = "learning_area"
    published_parent_filters = ("learning_area",)


class ChapterViewSet(PublishedContentQuerysetMixin, viewsets.ModelViewSet):
    queryset = Chapter.objects.select_related("course")
    serializer_class = ChapterSerializer
    parent_filter = "course"
    published_parent_filters = ("course", "course__learning_area")

    def perform_create(self, serializer):
        course = serializer.validated_data["course"]
        next_number = Chapter.objects.filter(course=course).count() + 1
        serializer.save(chapter_number=next_number)


class TopicViewSet(PublishedContentQuerysetMixin, viewsets.ModelViewSet):
    queryset = Topic.objects.select_related("chapter")
    serializer_class = TopicSerializer
    parent_filter = "chapter"
    published_parent_filters = ("chapter", "chapter__course", "chapter__course__learning_area")


class LearningMaterialViewSet(PublishedContentQuerysetMixin, viewsets.ModelViewSet):
    queryset = LearningMaterial.objects.select_related("topic")
    serializer_class = LearningMaterialSerializer
    parent_filter = "topic"
    published_parent_filters = ("topic", "topic__chapter", "topic__chapter__course", "topic__chapter__course__learning_area")


def course_matches_grade(target_grade, grade):
    value = (target_grade or "").strip().lower()
    if not value:
        return True
    numbers = [int(number) for number in re.findall(r"\d+", value)]
    if len(numbers) == 1:
        return grade == numbers[0]
    if len(numbers) >= 2 and re.search(r"[-–—]|\bto\b|\bthrough\b", value):
        lower, upper = numbers[0], numbers[1]
        return min(lower, upper) <= grade <= max(lower, upper)
    return grade in numbers


class StudentLearningDashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "role", None) != "STUDENT":
            return Response({"detail": "Student access required."}, status=403)

        enrollments = StudentEnrollment.objects.filter(
            student=request.user,
            status=StudentEnrollment.Status.ACTIVE,
            school__status=School.Status.APPROVED,
            school_class__is_active=True,
        ).select_related(
            "school", "school_class", "academic_session"
        ).order_by(
            "-academic_session__is_active", "-enrolled_at"
        )

        requested_school_id = request.query_params.get("school_id")
        if requested_school_id:
            enrollment = enrollments.filter(
                school__school_id=requested_school_id
            ).first()
            if enrollment is None:
                raise PermissionDenied("You do not have an active enrolment in this school.")
        else:
            school_ids = list(
                enrollments.order_by().values_list("school_id", flat=True).distinct()[:2]
            )
            if len(school_ids) > 1:
                raise ValidationError({
                    "school_id": "Select a school_id because you have active enrolments in multiple schools."
                })
            if not school_ids:
                raise PermissionDenied("No active approved school enrolment was found.")
            enrollment = enrollments.filter(school_id=school_ids[0]).first()

        grade = enrollment.school_class.grade_level
        course_queryset = Course.objects.filter(
            published=True,
            archived=False,
        ).prefetch_related(
            Prefetch("chapters", queryset=Chapter.objects.filter(published=True, archived=False).prefetch_related(
                Prefetch("topics", queryset=Topic.objects.filter(published=True, archived=False).prefetch_related(
                    Prefetch("materials", queryset=LearningMaterial.objects.filter(published=True, archived=False))
                ))
            ))
        )
        areas = LearningArea.objects.filter(
            published=True,
            archived=False,
        ).prefetch_related(Prefetch("courses", queryset=course_queryset, to_attr="published_courses"))

        area_data = []
        for area in areas:
            courses = []
            if grade is not None:
                for course in area.published_courses:
                    if not course_matches_grade(course.target_grade, grade):
                        continue
                    chapters = []
                    for chapter in course.chapters.all():
                        topics = []
                        for topic in chapter.topics.all():
                            topics.append({
                                "id": topic.id,
                                "title": topic.title,
                                "description": topic.description,
                                "order": topic.order,
                                "materials": [
                                    {
                                        "id": material.id,
                                        "title": material.title,
                                        "material_type": material.material_type,
                                        "content": material.content,
                                        "code": material.code,
                                        "configuration": material.configuration,
                                        "difficulty": material.difficulty,
                                        "order": material.order,
                                    }
                                    for material in topic.materials.all()
                                ],
                            })
                        chapters.append({
                            "id": chapter.id,
                            "title": chapter.title,
                            "chapter_number": chapter.chapter_number,
                            "description": chapter.description,
                            "order": chapter.order,
                            "topics": topics,
                        })
                    courses.append({
                        "id": course.id,
                        "title": course.title,
                        "description": course.description,
                        "target_grade": course.target_grade,
                        "difficulty": course.difficulty,
                        "chapters": chapters,
                    })
            area_data.append({
                "id": area.id,
                "name": area.name,
                "icon": area.icon,
                "description": area.description,
                "courses": courses,
            })

        return Response({
            "student": {
                "first_name": request.user.first_name,
                "last_name": request.user.last_name,
                "username": request.user.username,
            },
            "grade": grade,
            "school": enrollment.school.name,
            "school_id": enrollment.school.school_id,
            "academic_session": enrollment.academic_session.name,
            "areas": area_data,
        })
