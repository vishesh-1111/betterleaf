"""Server-side PostHog events. Safe by design: does nothing when no token is
configured, and an analytics failure never breaks a request."""

import logging

from django.conf import settings

logger = logging.getLogger(__name__)

_client = None


def _get_client():
    global _client  # noqa: PLW0603
    if _client is None and settings.POSTHOG_PROJECT_TOKEN:
        from posthog import Posthog

        _client = Posthog(settings.POSTHOG_PROJECT_TOKEN, host=settings.POSTHOG_HOST)
    return _client


def capture(distinct_id: str, event: str, properties: dict | None = None) -> None:
    try:
        client = _get_client()
        if client is not None:
            client.capture(event, distinct_id=distinct_id, properties=properties or {})
    except Exception:
        logger.exception("PostHog capture failed for %s", event)
