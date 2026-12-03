from rest_framework import serializers

from .models import (
    CodingChallenge, CodeLabExercise, Flashcard, GameActivity,
    PracticeExercise, Question, Quiz, QuizQuestion,
)


class QuestionSerializer(serializers.ModelSerializer):
    """The answer key is visible only to platform administrators."""

    class Meta:
        model = Question
        fields = [
            "id", "topic", "question_text", "question_type", "code_snippet",
            "options", "correct_answer", "explanation", "difficulty",
            "default_marks", "tags", "source_reference", "published",
            "archived", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_admin = bool(user and user.is_authenticated and (
            user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"
        ))
        if not is_admin:
            data.pop("correct_answer", None)
        return data

    def validate_options(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Options must be a JSON array.")
        return value

    def validate_correct_answer(self, value):
        if not isinstance(value, (dict, list, str, int, float, bool)):
            raise serializers.ValidationError("Answer must be valid JSON.")
        return value


class QuizQuestionSerializer(serializers.ModelSerializer):
    question_detail = serializers.SerializerMethodField()

    class Meta:
        model = QuizQuestion
        fields = ["id", "quiz", "question", "question_detail", "order", "marks"]
        read_only_fields = ["id", "question_detail"]

    def get_question_detail(self, obj):
        request = self.context.get("request")
        return QuestionSerializer(obj.question, context={"request": request}).data


class QuizSerializer(serializers.ModelSerializer):
    quiz_questions = serializers.SerializerMethodField()
    total_marks = serializers.IntegerField(read_only=True)

    def get_quiz_questions(self, obj):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        is_admin = bool(user and user.is_authenticated and (
            user.is_superuser or getattr(user, "role", None) == "SUPER_ADMIN"
        ))
        assignments = obj.quiz_questions.select_related("question", "question__topic")
        if not is_admin:
            assignments = assignments.filter(question__published=True, question__archived=False)
        return QuizQuestionSerializer(assignments, many=True, context=self.context).data

    class Meta:
        model = Quiz
        fields = [
            "id", "topic", "title", "instructions", "time_limit_minutes",
            "pass_marks", "randomize_questions", "published", "archived",
            "total_marks", "quiz_questions", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "total_marks", "quiz_questions", "created_at", "updated_at"]

    def validate(self, attrs):
        topic = attrs.get("topic", getattr(self.instance, "topic", None))
        if topic and attrs.get("pass_marks", getattr(self.instance, "pass_marks", 0)) < 0:
            raise serializers.ValidationError({"pass_marks": "Pass marks cannot be negative."})
        return attrs


class TopicActivitySerializer(serializers.ModelSerializer):
    """Shared validation for topic-owned activities."""

    def validate_configuration(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Configuration must be a JSON object.")
        return value

    def validate_test_cases(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Test cases must be a JSON array.")
        return value

    def validate_hints(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Hints must be a JSON array.")
        return value

    def validate_editable_values(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Editable values must be a JSON array.")
        return value


class PracticeExerciseSerializer(TopicActivitySerializer):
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


class GameActivitySerializer(TopicActivitySerializer):
    class Meta:
        model = GameActivity
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]


class CodingChallengeSerializer(TopicActivitySerializer):
    class Meta:
        model = CodingChallenge
        fields = "__all__"
        read_only_fields = ["id", "created_at", "updated_at"]
