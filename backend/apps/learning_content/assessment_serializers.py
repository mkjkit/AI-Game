from rest_framework import serializers

from apps.accounts.models import User
from .models import (
    CodingChallenge, CodeLabExercise, Flashcard, GameActivity, GameAttempt,
    GameQuestion, GameQuestionResponse, PracticeExercise, Question, Quiz,
    QuizQuestion,
)


class QuestionSerializer(serializers.ModelSerializer):
    """Question serializer; answer keys are only visible to platform admins."""

    class Meta:
        model = Question
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_admin = bool(
            user and user.is_authenticated
            and (user.is_superuser or getattr(user, "role", None) == User.Role.SUPER_ADMIN)
        )
        if not is_admin:
            fields.pop("correct_answer", None)
        return fields


class QuizSerializer(serializers.ModelSerializer):
    total_marks = serializers.IntegerField(read_only=True)
    quiz_questions = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at", "total_marks", "quiz_questions"]

    def get_quiz_questions(self, obj):
        return QuizQuestionSerializer(
            obj.quiz_questions.select_related("question").all(),
            many=True,
            context=self.context,
        ).data


class QuizQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = "__all__"
        read_only_fields = ["id"]


class PracticeExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = PracticeExercise
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class CodeLabExerciseSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeLabExercise
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class FlashcardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flashcard
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class CodingChallengeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodingChallenge
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class GameActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = GameActivity
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class GameQuestionPublicSerializer(serializers.ModelSerializer):
    question_id = serializers.IntegerField(source="question.id", read_only=True)
    prompt = serializers.CharField(source="question.question_text", read_only=True)
    question_type = serializers.CharField(source="question.question_type", read_only=True)
    code_snippet = serializers.CharField(source="question.code_snippet", read_only=True)
    options = serializers.JSONField(source="question.options", read_only=True)
    hint = serializers.SerializerMethodField()

    class Meta:
        model = GameQuestion
        fields = ["id", "question_id", "sequence", "points", "prompt", "question_type", "code_snippet", "options", "hint", "configuration"]

    def get_hint(self, obj):
        return obj.configuration.get("hint", "")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["configuration"] = _public_game_config(data.get("configuration", {}))
        return data


class GameCatalogSerializer(serializers.ModelSerializer):
    chapter_number = serializers.IntegerField(source="topic.chapter.chapter_number", read_only=True)
    chapter_title = serializers.CharField(source="topic.chapter.title", read_only=True)
    questions = serializers.SerializerMethodField()

    class Meta:
        model = GameActivity
        fields = [
            "id", "game_key", "title", "description", "game_type",
            "version", "configuration", "order", "topic", "chapter_number",
            "chapter_title", "questions",
        ]

    def get_questions(self, obj):
        assignments = obj.game_questions.filter(
            is_active=True,
            question__published=True,
            question__archived=False,
        ).select_related("question").order_by("sequence", "id")
        return GameQuestionPublicSerializer(assignments, many=True).data

    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["configuration"] = _public_game_config(data.get("configuration", {}))
        return data


def _public_game_config(value):
    """Strip answer-bearing keys from nested game configuration before delivery."""
    blocked = ("answer", "correct", "solution", "expected")
    if isinstance(value, dict):
        return {
            key: _public_game_config(item)
            for key, item in value.items()
            if not any(term in str(key).casefold() for term in blocked)
        }
    if isinstance(value, list):
        return [_public_game_config(item) for item in value]
    return value


class GameAttemptHistorySerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(source="game.title", read_only=True)
    game_key = serializers.CharField(source="game.game_key", read_only=True)
    school_id = serializers.CharField(source="school.school_id", read_only=True, allow_null=True)
    school_name = serializers.CharField(source="school.name", read_only=True, allow_null=True)

    class Meta:
        model = GameAttempt
        fields = [
            "id", "game", "game_title", "game_key", "school_id", "school_name",
            "academic_session", "school_class", "section", "game_version",
            "attempt_number", "score", "max_score", "correct_count",
            "incorrect_count", "status", "started_at", "completed_at",
            "time_taken_seconds",
        ]


class GameResponseInputSerializer(serializers.Serializer):
    question_id = serializers.IntegerField(required=False, allow_null=True)
    selected_answer = serializers.JSONField(required=False)
    response_data = serializers.JSONField(required=False)
    response_time_seconds = serializers.IntegerField(required=False, min_value=0, max_value=86400)
    attempts_count = serializers.IntegerField(required=False, min_value=1, max_value=100)


class GameAttemptSubmitSerializer(serializers.Serializer):
    responses = GameResponseInputSerializer(many=True, allow_empty=True)
