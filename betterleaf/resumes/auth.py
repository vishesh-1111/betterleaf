"""Workspace identity: who is making this request?

A signed-in user owns one workspace. A guest is identified by the signed
``bl_session`` cookie: ``{guest_id, workspace_id}``, which becomes
``{user_id, workspace_id}`` on login. The session, not the cookie, decides who a
signed-in user is.
"""

import uuid
from datetime import timedelta

from django.conf import settings
from django.core import signing
from django.utils import timezone

from betterleaf.resumes.models import Workspace

GUEST_COOKIE_NAME = "bl_session"
ANONYMOUS_WORKSPACE_TTL = timedelta(days=30)


_TOKEN_SALT = "betterleaf.resumes.bl_session"
ANALYTICS_ID_HEADER = "X-POSTHOG-DISTINCT-ID"
_MAX_ANALYTICS_ID_LENGTH = 200


def make_token(workspace_id, *, guest_id: str | None = None, user_id=None) -> str:
    """Sign a ``bl_session`` payload: exactly one of ``guest_id``/``user_id``."""
    if (guest_id is None) == (user_id is None):
        msg = "Pass exactly one of guest_id or user_id."
        raise ValueError(msg)
    payload = {"workspace_id": str(workspace_id)}
    if guest_id is not None:
        payload["guest_id"] = guest_id
    else:
        payload["user_id"] = str(user_id)
    return signing.dumps(payload, salt=_TOKEN_SALT)


def read_token(raw: str | None) -> dict | None:
    """The verified payload, or ``None`` if missing, tampered with or expired."""
    if not raw:
        return None
    try:
        payload = signing.loads(
            raw,
            salt=_TOKEN_SALT,
            max_age=int(ANONYMOUS_WORKSPACE_TTL.total_seconds()),
        )
    except signing.BadSignature:
        return None
    if not isinstance(payload, dict) or "workspace_id" not in payload:
        return None
    return payload


def read_guest_id(request) -> str | None:
    """The browser's PostHog distinct id from ``X-POSTHOG-DISTINCT-ID``."""
    raw = request.headers.get(ANALYTICS_ID_HEADER, "").strip()
    if not raw or len(raw) > _MAX_ANALYTICS_ID_LENGTH:
        return None
    return raw


def set_workspace_cookie(response, token: str) -> None:
    response.set_cookie(
        GUEST_COOKIE_NAME,
        token,
        max_age=int(ANONYMOUS_WORKSPACE_TTL.total_seconds()),
        httponly=True,
        samesite="Lax",
        # Shared across app./api. subdomains so the frontend's server-side
        # routing gate (proxy.ts) receives it. None => host-only (local dev).
        domain=getattr(settings, "SESSION_COOKIE_DOMAIN", None),
        secure=getattr(settings, "SESSION_COOKIE_SECURE", False),
    )


def delete_workspace_cookie(response) -> None:
    response.delete_cookie(
        GUEST_COOKIE_NAME,
        domain=getattr(settings, "SESSION_COOKIE_DOMAIN", None),
    )


def get_user_workspace(user) -> Workspace:
    """The signed-in user's workspace, created lazily on first use."""
    workspace, _ = Workspace.objects.get_or_create(user=user)
    return workspace


def get_guest_workspace(raw_token: str | None) -> Workspace | None:
    """The unexpired anonymous workspace named by a guest ``bl_session`` token."""
    guest = read_guest_token(raw_token)
    if guest is None:
        return None
    workspace_id, _ = guest
    workspace = Workspace.objects.filter(pk=workspace_id, user__isnull=True).first()
    if workspace is None:
        return None
    if workspace.expires_at is not None and workspace.expires_at < timezone.now():
        return None
    return workspace


def read_guest_token(raw_token: str | None) -> tuple[str, str] | None:
    """``(workspace_id, guest_id)`` from a guest token, else ``None``."""
    payload = read_token(raw_token)
    if payload is None or "guest_id" not in payload:
        return None
    try:
        uuid.UUID(payload["workspace_id"])
    except ValueError:
        return None
    return payload["workspace_id"], payload["guest_id"]


def create_guest_workspace(guest_id: str | None = None) -> tuple[Workspace, str]:
    """Mint an anonymous workspace.

    Returns ``(workspace, token)``; the token must be handed to the client via
    ``set_workspace_cookie``. ``guest_id`` is the browser's PostHog distinct id;
    without one the workspace id stands in for it.
    """
    workspace = Workspace.objects.create(
        expires_at=timezone.now() + ANONYMOUS_WORKSPACE_TTL,
    )
    token = make_token(workspace.id, guest_id=guest_id or str(workspace.id))
    return workspace, token


def resolve_identity(request) -> tuple[Workspace | None, str | None]:
    """``(workspace, distinct_id)`` for the signed-in user, else the cookie's guest."""
    user = getattr(request, "user", None)
    if user is not None and user.is_authenticated:
        return get_user_workspace(user), str(user.pk)
    raw = request.COOKIES.get(GUEST_COOKIE_NAME)
    workspace = get_guest_workspace(raw)
    if workspace is None:
        return None, None
    return workspace, read_guest_token(raw)[1]


def get_or_create_workspace(request) -> tuple[Workspace, str | None]:
    """The request's workspace, creating a guest one (and its token) if needed."""
    workspace = request.workspace
    if workspace is not None:
        return workspace, None
    return create_guest_workspace(read_guest_id(request))


def claim_guest_workspace(guest: Workspace, user) -> None:
    """Attach a guest workspace to the user that just logged in."""
    existing = Workspace.objects.filter(user=user).first()
    if existing is not None:
        merge_guest_workspace(guest, existing)
        return
    guest.user = user
    guest.expires_at = None
    guest.save(update_fields=["user", "expires_at"])


def merge_guest_workspace(guest: Workspace, existing: Workspace) -> None:
    """Fold a guest workspace into a user's already-existing workspace.

    Reached when a user who already owns a workspace logs in from a browser that
    holds a (valid) guest workspace.
    """
    msg = "merge_guest_workspace: not implemented yet"
    raise NotImplementedError(msg)
