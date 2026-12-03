from rest_framework import viewsets
from rest_framework.permissions import BasePermission, IsAuthenticated

from .models import (
    CodingChallenge, CodeLabExercise, Flashcard, GameActivity,
    PracticeExercise, Question, Quiz, QuizQuestion,
)
from .assessment_serializers import (
    CodingChallengeSerializer, CodeLabExerciseSerializer, FlashcardSerializer,
    GameActivitySerializer, PracticeExerciseSerializer, QuestionSerializer,
    QuizQuestionSerializer, QuizSerializer,
)


class IsAuthenticatedReadAndSuperAdminWrite(BasePermission):
    """Students/teachers can read published records; only SUPER_ADMIN can write."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        return user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"


class TopicActivityViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsAuthenticatedReadAndSuperAdminWrite]
    parent_filter = "topic"

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        is_admin = user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"
        if not is_admin:
            queryset = queryset.filter(published=True, archived=False)
            queryset = queryset.filter(
                topic__published=True, topic__archived=False,
                topic__chapter__published=True, topic__chapter__archived=False,
                topic__chapter__course__published=True, topic__chapter__course__archived=False,
                topic__chapter__course__learning_area__published=True,
                topic__chapter__course__learning_area__archived=False,
            )
        elif self.request.query_params.get("archived") != "true":
            queryset = queryset.filter(archived=False)

        topic_id = self.request.query_params.get(self.parent_filter)
        if topic_id:
            queryset = queryset.filter(topic_id=topic_id)
        return queryset


class QuestionViewSet(TopicActivityViewSet):
    queryset = Question.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = QuestionSerializer


class QuizViewSet(TopicActivityViewSet):
    queryset = Quiz.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    ).prefetch_related("quiz_questions__question")
    serializer_class = QuizSerializer


class QuizQuestionViewSet(viewsets.ModelViewSet):
    queryset = QuizQuestion.objects.select_related(
        "quiz", "quiz__topic", "question", "question__topic"
    )
    serializer_class = QuizQuestionSerializer
    permission_classes = [IsAuthenticated, IsAuthenticatedReadAndSuperAdminWrite]

    def get_queryset(self):
        queryset = super().get_queryset()
        user = self.request.user
        is_admin = user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"
        if not is_admin:
            queryset = queryset.filter(
                quiz__published=True, quiz__archived=False,
                quiz__topic__published=True, quiz__topic__archived=False,
                quiz__topic__chapter__published=True, quiz__topic__chapter__archived=False,
                quiz__topic__chapter__course__published=True, quiz__topic__chapter__course__archived=False,
                quiz__topic__chapter__course__learning_area__published=True,
                quiz__topic__chapter__course__learning_area__archived=False,
                question__published=True, question__archived=False,
            )
        quiz_id = self.request.query_params.get("quiz")
        if quiz_id:
            queryset = queryset.filter(quiz_id=quiz_id)
        return queryset

    def _validate_topic_match(self, serializer):
        quiz = serializer.validated_data.get("quiz", serializer.instance.quiz if serializer.instance else None)
        question = serializer.validated_data.get("question", serializer.instance.question if serializer.instance else None)
        if quiz and question and quiz.topic_id != question.topic_id:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"question": "Question and quiz must belong to the same topic."})

    def perform_create(self, serializer):
        self._validate_topic_match(serializer)
        serializer.save()

    def perform_update(self, serializer):
        self._validate_topic_match(serializer)
        serializer.save()


class PracticeExerciseViewSet(TopicActivityViewSet):
    queryset = PracticeExercise.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = PracticeExerciseSerializer


class CodeLabExerciseViewSet(TopicActivityViewSet):
    queryset = CodeLabExercise.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = CodeLabExerciseSerializer


class FlashcardViewSet(TopicActivityViewSet):
    queryset = Flashcard.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = FlashcardSerializer


class GameActivityViewSet(TopicActivityViewSet):
    queryset = GameActivity.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = GameActivitySerializer


class CodingChallengeViewSet(TopicActivityViewSet):
    queryset = CodingChallenge.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    )
    serializer_class = CodingChallengeSerializer
