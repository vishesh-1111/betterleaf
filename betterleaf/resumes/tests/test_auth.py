from __future__ import annotations

from datetime import timedelta

import pytest
from django.http import HttpRequest
from django.utils import timezone

from betterleaf.resumes.auth import create_guest_workspace
from betterleaf.resumes.auth import get_guest_workspace
from betterleaf.resumes.auth import get_or_create_workspace
from betterleaf.resumes.auth import get_user_workspace
from betterleaf.resumes.auth import make_token
from betterleaf.resumes.auth import read_token
from betterleaf.resumes.auth import resolve_identity
from betterleaf.resumes.models import Workspace
from betterleaf.users.tests.factories import UserFactory


def _guest_request(raw: str | None = None) -> HttpRequest:
    request = HttpRequest()
    request.COOKIES = {} if raw is None else {"bl_session": raw}
    return request


def _user_request(user) -> HttpRequest:
    request = HttpRequest()
    request.user = user
    return request


def test_get_guest_workspace_valid_token(db):
    workspace, raw = create_guest_workspace("ph-guest")

    assert get_guest_workspace(raw) == workspace


def test_get_guest_workspace_no_unknown_tampered_or_expired_token(db):
    workspace, raw = create_guest_workspace()
    expired, expired_raw = create_guest_workspace()
    Workspace.objects.filter(pk=expired.pk).update(
        expires_at=timezone.now() - timedelta(seconds=1),
    )

    assert get_guest_workspace(None) is None
    assert get_guest_workspace("unknown") is None
    assert get_guest_workspace(raw[:-2] + "xx") is None
    assert get_guest_workspace(expired_raw) is None


def test_get_guest_workspace_ignores_user_token_and_claimed_workspace(db):
    user = UserFactory.create()
    workspace = get_user_workspace(user)

    assert get_guest_workspace(make_token(workspace.id, user_id=user.pk)) is None
    assert get_guest_workspace(make_token(workspace.id, guest_id="g")) is None


def test_make_token_needs_exactly_one_identity(db):
    workspace, _ = create_guest_workspace()

    with pytest.raises(ValueError, match="exactly one"):
        make_token(workspace.id)
    with pytest.raises(ValueError, match="exactly one"):
        make_token(workspace.id, guest_id="g", user_id=1)


def test_get_user_workspace_creates_it_once(db):
    user = UserFactory.create()

    first = get_user_workspace(user)
    second = get_user_workspace(user)

    assert first == second
    assert Workspace.objects.filter(user=user).count() == 1


def test_create_guest_workspace_signs_guest_id_and_workspace_id(db):
    workspace, raw = create_guest_workspace("ph-guest")

    assert workspace.user_id is None
    assert workspace.expires_at is not None
    assert read_token(raw) == {
        "workspace_id": str(workspace.id),
        "guest_id": "ph-guest",
    }


def test_create_guest_workspace_without_header_uses_workspace_id(db):
    workspace, raw = create_guest_workspace()

    assert read_token(raw)["guest_id"] == str(workspace.id)


def test_user_token_payload(db):
    user = UserFactory.create()
    workspace = get_user_workspace(user)

    raw = make_token(workspace.id, user_id=user.pk)

    assert read_token(raw) == {
        "workspace_id": str(workspace.id),
        "user_id": str(user.pk),
    }


def test_resolve_identity_guest_without_cookie_is_none_and_creates_nothing(db):
    assert resolve_identity(_guest_request()) == (None, None)
    assert Workspace.objects.count() == 0


def test_resolve_identity_guest_with_cookie(db):
    workspace, raw = create_guest_workspace("ph-guest")

    assert resolve_identity(_guest_request(raw)) == (workspace, "ph-guest")


def test_resolve_identity_user_wins_over_guest_cookie(db):
    user = UserFactory.create()
    _, raw = create_guest_workspace("ph-guest")
    request = _user_request(user)
    request.COOKIES = {"bl_session": raw}

    assert resolve_identity(request) == (get_user_workspace(user), str(user.pk))


def test_resolve_identity_user_token_alone_does_not_authenticate(db):
    user = UserFactory.create()
    raw = make_token(get_user_workspace(user).id, user_id=user.pk)

    assert resolve_identity(_guest_request(raw)) == (None, None)


def test_get_or_create_workspace_mints_token_only_when_creating(db):
    request = _guest_request()
    request.headers = {"X-POSTHOG-DISTINCT-ID": " ph-guest "}
    request.workspace = None
    workspace, raw = get_or_create_workspace(request)
    assert read_token(raw)["guest_id"] == "ph-guest"
    assert workspace.user_id is None

    request.workspace = workspace
    again, raw_again = get_or_create_workspace(request)
    assert again == workspace
    assert raw_again is None
    assert Workspace.objects.count() == 1
