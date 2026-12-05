from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("resumes", "0010_workspace_posthog_analytics_id"),
    ]

    operations = [
        migrations.RemoveField(model_name="workspace", name="anonymous_token_hash"),
        migrations.RemoveField(model_name="workspace", name="posthog_analytics_id"),
    ]
