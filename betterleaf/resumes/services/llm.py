"""DeepSeek transport and prompt loading, shared by the resume LLM tasks.

Task-level functions (``extract_resume``, ``analyse_job_fit``) own their
prompts and validation; this module only knows how to talk to DeepSeek.
"""

import json
import time
from pathlib import Path

import httpx
from django.conf import settings

from betterleaf import analytics

_HTTP_OK = 200
_PROMPTS_DIR = Path(__file__).resolve().parent.parent / "prompts"


class LLMError(Exception):
    """The LLM call failed or returned something unusable."""


class LLMUnavailableError(LLMError):
    """Network trouble or a server-side error; worth retrying later."""


def load_prompt(name: str) -> str:
    """Return the text of ``prompts/<name>.md``."""
    return (_PROMPTS_DIR / f"{name}.md").read_text(encoding="utf-8")


def post_deepseek_chat(
    system: str, user: str, max_tokens: int, span_name: str = "deepseek_chat",
) -> dict:
    """Send one chat turn to DeepSeek in JSON mode and return the parsed object.

    Raises :class:`LLMUnavailableError` on transport failure or a 5xx, and
    :class:`LLMError` on any other bad status or malformed output. Every call
    is reported to PostHog as a ``$ai_generation`` (see ``analytics.ai_context``).
    """
    if not settings.DEEPSEEK_API_KEY:
        msg = "DeepSeek is not configured"
        raise LLMError(msg)

    messages = [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]
    meta: dict = {}
    started = time.monotonic()
    error: Exception | None = None
    try:
        return _send(messages, max_tokens, meta)
    except LLMError as exc:
        error = exc
        raise
    finally:
        _track_generation(span_name, messages, meta, error, time.monotonic() - started)


def _send(messages: list[dict], max_tokens: int, meta: dict) -> dict:
    """The HTTP exchange. Fills ``meta`` with status, usage and raw output."""
    body = {
        "model": settings.DEEPSEEK_MODEL,
        "messages": messages,
        "response_format": {"type": "json_object"},
        # Cap output; without this the model pads completion tokens, adding latency.
        "max_tokens": max_tokens,
        "stream": False,
    }
    headers = {
        "Authorization": f"Bearer {settings.DEEPSEEK_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        response = httpx.post(
            settings.DEEPSEEK_API_URL,
            headers=headers,
            json=body,
            timeout=httpx.Timeout(300.0),
        )
    except httpx.HTTPError as exc:
        msg = f"DeepSeek request failed: {exc}"
        raise LLMUnavailableError(msg) from exc

    meta["http_status"] = response.status_code
    if response.status_code != _HTTP_OK:
        msg = f"DeepSeek error {response.status_code}: {response.text[:500]}"
        error_cls = LLMUnavailableError if response.status_code >= 500 else LLMError  # noqa: PLR2004
        raise error_cls(msg)

    try:
        payload = response.json()
        content = payload["choices"][0]["message"]["content"]
        meta["output"] = content
        meta["usage"] = payload.get("usage") or {}
        parsed = json.loads(content)
    except (KeyError, IndexError, TypeError, json.JSONDecodeError) as exc:
        msg = "DeepSeek returned malformed output"
        raise LLMError(msg) from exc
    if not isinstance(parsed, dict):
        msg = "DeepSeek returned malformed output"
        raise LLMError(msg)
    return parsed


def _track_generation(
    span_name: str,
    messages: list[dict],
    meta: dict,
    error: Exception | None,
    latency: float,
) -> None:
    usage = meta.get("usage") or {}
    properties = {
        "$ai_provider": "deepseek",
        "$ai_model": settings.DEEPSEEK_MODEL,
        "$ai_span_name": span_name,
        "$ai_input": messages,
        "$ai_input_tokens": usage.get("prompt_tokens"),
        "$ai_output_tokens": usage.get("completion_tokens"),
        "$ai_latency": latency,
        "$ai_base_url": settings.DEEPSEEK_API_URL,
        "$ai_http_status": meta.get("http_status"),
        "$ai_is_error": error is not None,
    }
    if meta.get("output") is not None:
        properties["$ai_output_choices"] = [
            {"role": "assistant", "content": meta["output"]},
        ]
    if error is not None:
        properties["$ai_error"] = str(error)
    analytics.capture_ai_generation(properties)
