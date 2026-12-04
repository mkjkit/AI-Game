from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    ChapterViewSet, CourseViewSet, LearningAreaViewSet,
    LearningMaterialViewSet, StudentLearningDashboardView, TopicViewSet,
)
from .assessment_views import (
    CodingChallengeViewSet, CodeLabExerciseViewSet, FlashcardViewSet,
    GameActivityViewSet, GameAttemptHistoryView, GameAttemptSubmitView,
    PracticeExerciseViewSet, QuestionViewSet, QuizQuestionViewSet, QuizViewSet,
)

router = DefaultRouter()
router.register("areas", LearningAreaViewSet, basename="learning-area")
router.register("courses", CourseViewSet, basename="learning-course")
router.register("chapters", ChapterViewSet, basename="learning-chapter")
router.register("topics", TopicViewSet, basename="learning-topic")
router.register("materials", LearningMaterialViewSet, basename="learning-material")
router.register("questions", QuestionViewSet, basename="learning-question")
router.register("quizzes", QuizViewSet, basename="learning-quiz")
router.register("quiz-questions", QuizQuestionViewSet, basename="learning-quiz-question")
router.register("practice-exercises", PracticeExerciseViewSet, basename="learning-practice-exercise")
router.register("code-lab-exercises", CodeLabExerciseViewSet, basename="learning-code-lab-exercise")
router.register("flashcards", FlashcardViewSet, basename="learning-flashcard")
router.register("games", GameActivityViewSet, basename="learning-game")
router.register("challenges", CodingChallengeViewSet, basename="learning-challenge")

urlpatterns = [
    *router.urls,
    path("game-attempts/my/", GameAttemptHistoryView.as_view(), name="my-game-attempts"),
    path("game-attempts/<int:pk>/submit/", GameAttemptSubmitView.as_view(), name="submit-game-attempt"),
    path("student-dashboard/", StudentLearningDashboardView.as_view(), name="student-learning-dashboard"),
]
