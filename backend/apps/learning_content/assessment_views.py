from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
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
        # Checking a submitted answer is a learner action, not content editing.
        # Keep all other write operations restricted to platform super admins.
        if getattr(view, "action", None) == "check_answer" and request.method == "POST":
            return getattr(user, "role", None) == "STUDENT" or user.is_superuser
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

    @action(detail=True, methods=["post"], url_path="check-answer")
    def check_answer(self, request, pk=None):
        """Check a learner's typed answer without exposing answer keys in GET responses."""
        question = self.get_object()
        submitted = request.data.get("answer", "")
        if not isinstance(submitted, str) or not submitted.strip():
            return Response(
                {"detail": "Enter an answer before submitting."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        expected = question.correct_answer
        if isinstance(expected, dict):
            accepted = expected.get("accepted_answers", expected.get("answers"))
            if accepted is None:
                accepted = expected.get("value", expected.get("answer", ""))
        else:
            accepted = expected
        if not isinstance(accepted, list):
            accepted = [accepted]

        def normalize(value):
            return " ".join(str(value).strip().casefold().split())

        correct = normalize(submitted) in {normalize(value) for value in accepted if value is not None}
        explanation = question.explanation or "Review the concept and try the next question."
        display_answer = accepted[0] if accepted else ""
        return Response({
            "is_correct": correct,
            "correct_answer": display_answer,
            "explanation": explanation,
            "message": "Correct answer!" if correct else "Not quite. Review the explanation and compare it with the correct answer.",
        })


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
