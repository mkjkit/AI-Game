from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("learning_content", "0005_gameattempt_school_scope"),
        ("schools", "0005_studentenrollment_scope_indexes"),
    ]

    operations = [
        migrations.AddIndex(
            model_name="gameattempt",
            index=models.Index(
                fields=["school", "academic_session", "student", "-started_at"],
                name="ga_school_session_student_idx",
            ),
        ),
    ]
