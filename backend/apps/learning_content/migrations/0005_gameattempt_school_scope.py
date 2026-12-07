from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("learning_content", "0004_game_assessment_models"),
        ("schools", "0004_studentenrollment_admission_id"),
    ]

    operations = [
        migrations.AddField(
            model_name="gameattempt",
            name="school",
            field=models.ForeignKey(
                blank=True, db_index=True, null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="game_attempts", to="schools.school",
            ),
        ),
        migrations.AddField(
            model_name="gameattempt",
            name="academic_session",
            field=models.ForeignKey(
                blank=True, null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="game_attempts", to="schools.academicsession",
            ),
        ),
        migrations.AddField(
            model_name="gameattempt",
            name="school_class",
            field=models.ForeignKey(
                blank=True, null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="game_attempts", to="schools.schoolclass",
            ),
        ),
        migrations.AddField(
            model_name="gameattempt",
            name="section",
            field=models.ForeignKey(
                blank=True, null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="game_attempts", to="schools.classsection",
            ),
        ),
        migrations.AddIndex(
            model_name="gameattempt",
            index=models.Index(
                fields=["school", "school_class", "section", "status"],
                name="ga_school_class_status_idx",
            ),
        ),
    ]
