from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("schools", "0004_studentenrollment_admission_id"),
    ]

    operations = [
        migrations.AddIndex(
            model_name="studentenrollment",
            index=models.Index(
                fields=["school", "academic_session", "school_class", "status"],
                name="se_school_session_class_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="studentenrollment",
            index=models.Index(
                fields=["student", "school", "academic_session"],
                name="se_student_school_session_idx",
            ),
        ),
    ]
