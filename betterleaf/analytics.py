"""Server-side PostHog events.

An analytics failure never breaks a request, but it is never silent either:
a missing token is logged as an error, and so is every batch PostHog rejects
(wrong token or host, network trouble, oversized events).
"""

import contextvars
import logging
import uuid
from contextlib import contextmanager

from django.conf import settings

logger = logging.getLogger(__name__)

_client = None
_warned_missing_token = False


def _on_upload_error(error: Exception, batch: list) -> None:
    """Called by the SDK's background thread when a batch can't be delivered."""
    logger.error(
        "PostHog rejected %d event(s): %s. Check POSTHOG_PROJECT_TOKEN and "
        "POSTHOG_HOST (%s).",
        len(batch),
        error,
        settings.POSTHOG_HOST,
    )


def _get_client():
    global _client, _warned_missing_token  # noqa: PLW0603
    if _client is None:
        if not settings.POSTHOG_PROJECT_TOKEN:
            if not _warned_missing_token:
                _warned_missing_token = True
                logger.error(
                    "POSTHOG_PROJECT_TOKEN is not set: analytics events are being "
                    "dropped.",
                )
            return None
        from posthog import Posthog

        _client = Posthog(
            settings.POSTHOG_PROJECT_TOKEN,
            host=settings.POSTHOG_HOST,
            on_error=_on_upload_error,
        )
    return _client


def capture(distinct_id: str, event: str, properties: dict | None = None) -> None:
    try:
        client = _get_client()
        if client is not None:
            client.capture(event, distinct_id=distinct_id, properties=properties or {})
    except Exception:
        logger.exception("PostHog capture failed for %s", event)


def distinct_id_for(workspace) -> str:
    """The PostHog person a workspace's events belong to.

    A signed-in user is identified in the browser by their primary key. A guest
    is the anonymous id the browser sent (``X-POSTHOG-DISTINCT-ID``), which
    ``posthog.identify`` merges into the user on login. The workspace id is the
    fallback when a guest never sent one.
    """
    if workspace.user_id is not None:
        return str(workspace.user_id)
    return workspace.posthog_analytics_id or str(workspace.id)


# Who an LLM call is for, and which trace it belongs to. Set once around a task
# or request so the transport doesn't need them threaded through every layer.
_ai_context: contextvars.ContextVar[dict | None] = contextvars.ContextVar(
    "ai_context", default=None,
)


@contextmanager
def ai_context(workspace, trace_id: str | None = None):
    """Attribute LLM calls made inside the block to ``workspace``'s person.

    All calls in one block share a ``$ai_trace_id`` so retries and repeated
    attempts group into a single trace.
    """
    token = _ai_context.set(
        {
            "distinct_id": distinct_id_for(workspace),
            "trace_id": trace_id or str(uuid.uuid4()),
        },
    )
    try:
        yield
    finally:
        _ai_context.reset(token)


def capture_ai_generation(properties: dict) -> None:
    """Send a ``$ai_generation`` event for the current ``ai_context``.

    Uses the dedicated AI ingestion path, which accepts events up to 8MB (a full
    resume plus prompt can exceed what plain ``capture`` allows).
    """
    ctx = _ai_context.get() or {}
    distinct_id = ctx.get("distinct_id")
    props = {**properties, "$ai_trace_id": ctx.get("trace_id") or str(uuid.uuid4())}
    if distinct_id is None:
        # No workspace (e.g. a management command): don't create a person.
        distinct_id = str(uuid.uuid4())
        props["$process_person_profile"] = False
    try:
        client = _get_client()
        if client is not None:
            client.capture_ai("$ai_generation", distinct_id=distinct_id, properties=props)
    except Exception:
        logger.exception("PostHog AI capture failed")
