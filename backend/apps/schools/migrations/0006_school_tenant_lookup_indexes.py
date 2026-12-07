from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("schools", "0005_studentenrollment_scope_indexes"),
    ]

    operations = [
        migrations.AddIndex(
            model_name="schoolmembership",
            index=models.Index(
                fields=["user", "role", "is_active"],
                name="sm_user_role_active_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="parentstudentlink",
            index=models.Index(
                fields=["parent", "school", "is_active"],
                name="psl_parent_school_active_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="teacherassignment",
            index=models.Index(
                fields=["teacher", "is_active", "school"],
                name="ta_teacher_active_school_idx",
            ),
        ),
        migrations.AddIndex(
            model_name="teacherassignment",
            index=models.Index(
                fields=["school", "academic_session", "school_class", "is_active"],
                name="ta_school_session_class_idx",
            ),
        ),
    ]
