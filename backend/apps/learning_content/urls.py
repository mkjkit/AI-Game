from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ChapterViewSet,
    CourseViewSet,
    LearningAreaViewSet,
    LearningMaterialViewSet,
    StudentLearningDashboardView,
    TopicViewSet,
)

router = DefaultRouter()
router.register("areas", LearningAreaViewSet, basename="learning-area")
router.register("courses", CourseViewSet, basename="learning-course")
router.register("chapters", ChapterViewSet, basename="learning-chapter")
router.register("topics", TopicViewSet, basename="learning-topic")
router.register("materials", LearningMaterialViewSet, basename="learning-material")

urlpatterns = [
    *router.urls,
    path("student-dashboard/", StudentLearningDashboardView.as_view(), name="student-learning-dashboard"),
]
