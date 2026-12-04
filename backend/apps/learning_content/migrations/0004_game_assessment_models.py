# Generated for game assessment persistence.
from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("learning_content", "0003_learning_activities_and_assessments"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.AddField(
            model_name="gameactivity",
            name="game_key",
            field=models.CharField(blank=True, max_length=180, null=True, unique=True),
        ),
        migrations.AddField(
            model_name="gameactivity",
            name="version",
            field=models.PositiveSmallIntegerField(default=1),
        ),
        migrations.CreateModel(
            name="GameQuestion",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("sequence", models.PositiveIntegerField(default=0)),
                ("points", models.PositiveSmallIntegerField(default=1)),
                ("configuration", models.JSONField(blank=True, default=dict)),
                ("is_active", models.BooleanField(default=True)),
                ("game", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="game_questions", to="learning_content.gameactivity")),
                ("question", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="game_assignments", to="learning_content.question")),
            ],
            options={"ordering": ["sequence", "id"]},
        ),
        migrations.AddConstraint(
            model_name="gamequestion",
            constraint=models.UniqueConstraint(fields=("game", "question"), name="unique_question_per_game"),
        ),
        migrations.AddConstraint(
            model_name="gamequestion",
            constraint=models.UniqueConstraint(fields=("game", "sequence"), name="unique_game_question_sequence"),
        ),
        migrations.CreateModel(
            name="GameAttempt",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("game_version", models.PositiveSmallIntegerField(default=1)),
                ("attempt_number", models.PositiveIntegerField(default=1)),
                ("score", models.PositiveIntegerField(default=0)),
                ("max_score", models.PositiveIntegerField(default=0)),
                ("correct_count", models.PositiveIntegerField(default=0)),
                ("incorrect_count", models.PositiveIntegerField(default=0)),
                ("status", models.CharField(choices=[("in_progress", "In progress"), ("completed", "Completed"), ("abandoned", "Abandoned")], db_index=True, default="in_progress", max_length=20)),
                ("started_at", models.DateTimeField(auto_now_add=True)),
                ("completed_at", models.DateTimeField(blank=True, null=True)),
                ("time_taken_seconds", models.PositiveIntegerField(default=0)),
                ("game", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="attempts", to="learning_content.gameactivity")),
                ("student", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="game_attempts", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-started_at", "-id"]},
        ),
        migrations.AddConstraint(
            model_name="gameattempt",
            constraint=models.UniqueConstraint(fields=("student", "game", "attempt_number"), name="unique_student_game_attempt_number"),
        ),
        migrations.AddIndex(
            model_name="gameattempt",
            index=models.Index(fields=["student", "status", "-started_at"], name="game_attempt_student_status_idx"),
        ),
        migrations.AddIndex(
            model_name="gameattempt",
            index=models.Index(fields=["game", "status", "-started_at"], name="game_attempt_game_status_idx"),
        ),
        migrations.CreateModel(
            name="GameQuestionResponse",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("selected_answer", models.JSONField(blank=True, default=dict)),
                ("response_data", models.JSONField(blank=True, default=dict)),
                ("is_correct", models.BooleanField(blank=True, null=True)),
                ("points_awarded", models.PositiveIntegerField(default=0)),
                ("response_time_seconds", models.PositiveIntegerField(default=0)),
                ("attempts_count", models.PositiveSmallIntegerField(default=1)),
                ("responded_at", models.DateTimeField(auto_now=True)),
                ("attempt", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="responses", to="learning_content.gameattempt")),
                ("question", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, related_name="game_responses", to="learning_content.question")),
            ],
            options={"ordering": ["responded_at", "id"]},
        ),
        migrations.AddConstraint(
            model_name="gamequestionresponse",
            constraint=models.UniqueConstraint(fields=("attempt", "question"), name="unique_question_response_per_attempt"),
        ),
        migrations.AddIndex(
            model_name="gamequestionresponse",
            index=models.Index(fields=["attempt", "is_correct"], name="game_response_attempt_correct_idx"),
        ),
    ]
