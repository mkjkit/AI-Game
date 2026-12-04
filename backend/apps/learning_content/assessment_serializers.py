from rest_framework import serializers

from .models import (
    CodingChallenge, CodeLabExercise, Flashcard, GameActivity, GameAttempt,
    GameQuestion, GameQuestionResponse, PracticeExercise, Question, Quiz,
    QuizQuestion,
)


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

    class Meta:
        model = GameAttempt
        fields = [
            "id", "game", "game_title", "game_key", "game_version",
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
