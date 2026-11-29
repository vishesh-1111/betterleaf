from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("resumes", "0009_compilation_exit_status"),
    ]

    operations = [
        migrations.AddField(
            model_name="workspace",
            name="posthog_analytics_id",
            field=models.CharField(blank=True, default="", max_length=200),
        ),
    ]
