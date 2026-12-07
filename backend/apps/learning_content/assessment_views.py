from django.db import transaction
from django.db.models import Max
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from .models import (
    CodingChallenge, CodeLabExercise, Flashcard, GameActivity, GameAttempt,
    GameQuestion, GameQuestionResponse, PracticeExercise, Question, Quiz,
    QuizQuestion,
)
from .assessment_serializers import (
    CodingChallengeSerializer, CodeLabExerciseSerializer, FlashcardSerializer,
    GameActivitySerializer, GameAttemptHistorySerializer,
    GameAttemptSubmitSerializer, GameCatalogSerializer, PracticeExerciseSerializer,
    QuestionSerializer, QuizQuestionSerializer, QuizSerializer,
)


class IsAuthenticatedReadAndSuperAdminWrite(BasePermission):
    """Students/teachers can read published records; only SUPER_ADMIN can write."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if request.method in ("GET", "HEAD", "OPTIONS"):
            return True
        action = getattr(view, "action", None)
        if action == "check_answer" and request.method == "POST":
            return getattr(user, "role", None) == "STUDENT" or user.is_superuser
        if action == "start" and request.method == "POST":
            return getattr(user, "role", None) == "STUDENT"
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
        question = self.get_object()
        submitted = request.data.get("answer", "")
        if not isinstance(submitted, str) or not submitted.strip():
            return Response({"detail": "Enter an answer before submitting."}, status=status.HTTP_400_BAD_REQUEST)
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
        return Response({
            "is_correct": correct,
            "explanation": question.explanation,
            "message": "Correct answer!" if correct else "Not quite. Review the explanation and try again.",
        })


class QuizViewSet(TopicActivityViewSet):
    queryset = Quiz.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    ).prefetch_related("quiz_questions__question")
    serializer_class = QuizSerializer


class QuizQuestionViewSet(viewsets.ModelViewSet):
    queryset = QuizQuestion.objects.select_related("quiz", "quiz__topic", "question", "question__topic")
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
            raise ValidationError({"question": "Question and quiz must belong to the same topic."})

    def perform_create(self, serializer):
        self._validate_topic_match(serializer)
        serializer.save()

    def perform_update(self, serializer):
        self._validate_topic_match(serializer)
        serializer.save()


class PracticeExerciseViewSet(TopicActivityViewSet):
    queryset = PracticeExercise.objects.select_related("topic", "topic__chapter", "topic__chapter__course", "topic__chapter__course__learning_area")
    serializer_class = PracticeExerciseSerializer


class CodeLabExerciseViewSet(TopicActivityViewSet):
    queryset = CodeLabExercise.objects.select_related("topic", "topic__chapter", "topic__chapter__course", "topic__chapter__course__learning_area")
    serializer_class = CodeLabExerciseSerializer


class FlashcardViewSet(TopicActivityViewSet):
    queryset = Flashcard.objects.select_related("topic", "topic__chapter", "topic__chapter__course", "topic__chapter__course__learning_area")
    serializer_class = FlashcardSerializer


class GameActivityViewSet(TopicActivityViewSet):
    queryset = GameActivity.objects.select_related(
        "topic", "topic__chapter", "topic__chapter__course",
        "topic__chapter__course__learning_area",
    ).prefetch_related("game_questions__question")
    serializer_class = GameActivitySerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        game_key = self.request.query_params.get("game_key")
        if game_key:
            queryset = queryset.filter(game_key=game_key)

        # A chapter number is only unique inside a course. Require the
        # course ID when filtering by chapter so courses can safely share
        # the same game catalogue endpoint.
        chapter_number = self.request.query_params.get("chapter_number")
        course_id = self.request.query_params.get("course_id")
        if chapter_number:
            try:
                chapter_number = int(chapter_number)
            except (TypeError, ValueError):
                raise ValidationError({"chapter_number": "Provide a valid chapter number."})
            queryset = queryset.filter(topic__chapter__chapter_number=chapter_number)
        if course_id:
            try:
                course_id = int(course_id)
            except (TypeError, ValueError):
                raise ValidationError({"course_id": "Provide a valid course ID."})
            queryset = queryset.filter(topic__chapter__course_id=course_id)
        elif chapter_number:
            # Preserve the historical Python catalogue behaviour for older
            # clients that send chapter_number without course_id.
            queryset = queryset.filter(
                topic__chapter__course__title__iexact="Python Programming for School Students",
                topic__chapter__course__learning_area__name__iexact="Python Programming",
            )
        return queryset

    def get_serializer_class(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS") and not (
            self.request.user.is_superuser or getattr(self.request.user, "role", None) == "SUPER_ADMIN"
        ):
            return GameCatalogSerializer
        return GameActivitySerializer

    @action(detail=True, methods=["post"], url_path="start")
    def start(self, request, pk=None):
        if getattr(request.user, "role", None) != User.Role.STUDENT:
            raise PermissionDenied("Only students can start game attempts.")
        game = self.get_object()
        from apps.schools.models import School, StudentEnrollment

        requested_school_id = request.data.get("school_id")
        enrollments = StudentEnrollment.objects.filter(
            student=request.user,
            status=StudentEnrollment.Status.ACTIVE,
            school__status=School.Status.APPROVED,
        ).select_related("school", "academic_session", "school_class", "section")
        if requested_school_id:
            enrollment = enrollments.filter(school__school_id=requested_school_id).order_by("-academic_session__start_date").first()
        else:
            choices = list(enrollments.order_by("-academic_session__start_date")[:2])
            enrollment = choices[0] if len(choices) == 1 else None
        if enrollment is None:
            raise ValidationError({"school_id": "Provide school_id for an active enrolment. It is required if you attend more than one school."})

        with transaction.atomic():
            User.objects.select_for_update().get(pk=request.user.pk)
            # Attempt numbers remain unique per student/game across all schools.
            last_number = GameAttempt.objects.filter(
                student=request.user, game=game
            ).aggregate(value=Max("attempt_number"))["value"] or 0
            attempt = GameAttempt.objects.create(
                student=request.user, game=game, school=enrollment.school,
                academic_session=enrollment.academic_session,
                school_class=enrollment.school_class, section=enrollment.section,
                game_version=game.version, attempt_number=last_number + 1,
            )
        return Response({
            "attempt_id": attempt.pk,
            "game_id": game.pk,
            "game_key": game.game_key,
            "game_version": attempt.game_version,
            "attempt_number": attempt.attempt_number,
            "school_id": attempt.school.school_id,
            "school_name": attempt.school.name,
            "class_id": attempt.school_class_id,
            "section_id": attempt.section_id,
            "status": attempt.status,
            "started_at": attempt.started_at,
        }, status=status.HTTP_201_CREATED)


class GameAttemptSubmitView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        if getattr(request.user, "role", None) != User.Role.STUDENT:
            raise PermissionDenied("Only students can submit game attempts.")
        serializer = GameAttemptSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        submitted = serializer.validated_data["responses"]

        with transaction.atomic():
            try:
                attempt = GameAttempt.objects.select_for_update().select_related(
                    "game", "game__topic", "game__topic__chapter",
                    "school", "academic_session", "school_class", "section",
                ).get(pk=pk, student=request.user)
            except GameAttempt.DoesNotExist:
                return Response({"detail": "Attempt not found."}, status=status.HTTP_404_NOT_FOUND)

            # The attempt's tenant context is captured at start time. Do not
            # accept a school_id from the browser when submitting responses.
            if not attempt.school_id or not attempt.academic_session_id:
                raise ValidationError({
                    "detail": "This attempt has no school context and cannot be submitted. Please start a new attempt."
                })
            from apps.schools.models import StudentEnrollment
            enrollment_exists = StudentEnrollment.objects.filter(
                student=request.user,
                school_id=attempt.school_id,
                academic_session_id=attempt.academic_session_id,
                school_class_id=attempt.school_class_id,
                section_id=attempt.section_id,
            ).exists()
            if not enrollment_exists:
                raise PermissionDenied("You are not enrolled in the school context for this attempt.")

            if attempt.status != GameAttempt.Status.IN_PROGRESS:
                raise ValidationError({"detail": "This attempt has already been submitted."})

            assignments = {
                item.question_id: item
                for item in GameQuestion.objects.filter(
                    game=attempt.game, is_active=True,
                    question__published=True, question__archived=False,
                ).select_related("question")
            }
            seen = set()
            response_rows = []
            question_results = []
            score = correct_count = 0
            max_score = sum(item.points for item in assignments.values())
            for item in submitted:
                question_id = item.get("question_id")
                if question_id is None:
                    if not item.get("response_data"):
                        raise ValidationError({"responses": "Custom game responses must include response_data."})
                    response_rows.append(GameQuestionResponse(
                        attempt=attempt,
                        selected_answer=item.get("selected_answer", {}),
                        response_data=item["response_data"],
                        response_time_seconds=item.get("response_time_seconds", 0),
                        attempts_count=item.get("attempts_count", 1),
                    ))
                    continue
                if question_id in seen:
                    raise ValidationError({"responses": f"Question {question_id} was submitted more than once."})
                seen.add(question_id)
                assignment = assignments.get(question_id)
                if assignment is None:
                    raise ValidationError({"responses": f"Question {question_id} is not assigned to this game."})
                selected = item.get("selected_answer")
                correct = _answers_match(
                    assignment.question.correct_answer,
                    selected,
                    assignment.question.options,
                )
                points = assignment.points if correct else 0
                score += points
                correct_count += int(correct)
                correct_option_index = next((
                    index for index, option in enumerate(assignment.question.options or [])
                    if _answers_match(assignment.question.correct_answer, index, assignment.question.options)
                ), None)
                correct_option = None
                if correct_option_index is not None:
                    correct_option = assignment.question.options[correct_option_index]
                    if isinstance(correct_option, dict):
                        correct_option = correct_option.get("value", correct_option.get("label", correct_option.get("text", correct_option)))
                question_results.append({
                    "question_id": question_id,
                    "selected_answer": selected,
                    "is_correct": correct,
                    "correct_option_index": correct_option_index,
                    "correct_answer": correct_option,
                    "explanation": assignment.question.explanation,
                })
                response_rows.append(GameQuestionResponse(
                    attempt=attempt,
                    question=assignment.question,
                    selected_answer=selected if selected is not None else {},
                    is_correct=correct,
                    points_awarded=points,
                    response_time_seconds=item.get("response_time_seconds", 0),
                    attempts_count=item.get("attempts_count", 1),
                ))

            GameQuestionResponse.objects.bulk_create(response_rows)
            attempt.score = score
            attempt.max_score = max_score
            attempt.correct_count = correct_count
            attempt.incorrect_count = max(0, len(assignments) - correct_count)
            attempt.time_taken_seconds = max(0, int((timezone.now() - attempt.started_at).total_seconds()))
            attempt.status = GameAttempt.Status.COMPLETED
            attempt.completed_at = timezone.now()
            attempt.save(update_fields=[
                "score", "max_score", "correct_count", "incorrect_count",
                "time_taken_seconds", "status", "completed_at",
            ])

        return Response({
            "attempt_id": attempt.pk,
            "status": attempt.status,
            "score": attempt.score,
            "max_score": attempt.max_score,
            "correct_count": attempt.correct_count,
            "incorrect_count": attempt.incorrect_count,
            "completion_percentage": round(attempt.score / attempt.max_score * 100, 2) if attempt.max_score else 0,
            "time_taken_seconds": attempt.time_taken_seconds,
            "question_results": question_results,
        })


def _answers_match(expected, submitted, options=None):
    """Compare answer-key JSON shapes; accept either option index or option text."""
    if isinstance(submitted, int) and isinstance(options, list) and 0 <= submitted < len(options):
        selected_option = options[submitted]
        if isinstance(selected_option, dict):
            selected_option = selected_option.get("value", selected_option.get("label", selected_option.get("text", selected_option)))
        submitted_candidates = [submitted, selected_option]
    else:
        submitted_candidates = [submitted]
    if isinstance(expected, dict):
        if "option_index" in expected:
            target = expected["option_index"]
        elif "value" in expected:
            target = expected["value"]
        elif "answer" in expected:
            target = expected["answer"]
        elif "accepted_answers" in expected:
            accepted = expected["accepted_answers"]
            return any(_answers_match(value, submitted, options) for value in accepted)
        elif "answers" in expected:
            accepted = expected["answers"]
            return any(_answers_match(value, submitted, options) for value in accepted)
        else:
            target = expected
    else:
        target = expected
    return any(_normalize_answer(target) == _normalize_answer(candidate) for candidate in submitted_candidates)


def _normalize_answer(value):
    if isinstance(value, str):
        return " ".join(value.strip().casefold().split())
    return value


class GameAttemptHistoryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if getattr(request.user, "role", None) != User.Role.STUDENT:
            raise PermissionDenied("Only students can view their game attempts.")
        from apps.schools.models import School, StudentEnrollment

        # A learner may have enrolments in multiple schools. Resolve the
        # tenant from a validated enrolment, never from an untrusted client
        # parameter alone.
        requested_school_id = request.query_params.get("school_id")
        enrollments = StudentEnrollment.objects.filter(
            student=request.user,
            status=StudentEnrollment.Status.ACTIVE,
            school__status=School.Status.APPROVED,
        ).select_related("school")
        if requested_school_id:
            enrollment = enrollments.filter(
                school__school_id=requested_school_id
            ).first()
            if enrollment is None:
                raise PermissionDenied("You do not have an active enrolment in this school.")
            school = enrollment.school
        else:
            school_ids = list(
                enrollments.order_by().values_list("school_id", flat=True).distinct()[:2]
            )
            if len(school_ids) != 1:
                raise ValidationError({
                    "school_id": "Select a school_id to view attempts when you have zero or multiple active school enrolments."
                })
            school = enrollments.filter(school_id=school_ids[0]).first().school

        attempts = GameAttempt.objects.filter(
            student=request.user,
            school=school,
        ).select_related(
            "game", "school", "academic_session", "school_class", "section"
        ).order_by("-started_at")
        return Response(GameAttemptHistorySerializer(attempts, many=True).data)


class CodingChallengeViewSet(TopicActivityViewSet):
    queryset = CodingChallenge.objects.select_related("topic", "topic__chapter", "topic__chapter__course", "topic__chapter__course__learning_area")
    serializer_class = CodingChallengeSerializer
