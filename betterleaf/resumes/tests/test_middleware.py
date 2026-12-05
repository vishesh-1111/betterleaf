from __future__ import annotations

from django.http import HttpResponse
from django.test import RequestFactory

from betterleaf.resumes.auth import create_guest_workspace
from betterleaf.resumes.middleware import WorkspaceMiddleware
from betterleaf.resumes.models import Workspace
from betterleaf.users.tests.factories import UserFactory


def _run(path: str, *, user=None, cookie: str | None = None):
    """Run the middleware; return ``(workspace, distinct_id)`` the view would see."""
    request = RequestFactory().get(path)
    if user is not None:
        request.user = user
    if cookie is not None:
        request.COOKIES["bl_session"] = cookie
    seen = {}

    def view(req):
        seen["identity"] = (req.workspace, req.distinct_id)
        return HttpResponse()

    WorkspaceMiddleware(view)(request)
    return seen["identity"]


def test_guest_without_cookie_gets_none_and_nothing_is_created(db):
    assert _run("/api/workspace/") == (None, None)
    assert Workspace.objects.count() == 0


def test_guest_with_valid_cookie_gets_workspace_and_guest_id(db):
    workspace, raw = create_guest_workspace("ph-guest")

    assert _run("/api/workspace/", cookie=raw) == (workspace, "ph-guest")


def test_guest_with_unknown_cookie_gets_none(db):
    assert _run("/api/workspace/", cookie="bogus") == (None, None)
    assert Workspace.objects.count() == 0


def test_authenticated_user_gets_workspace_and_pk_created_lazily(db):
    user = UserFactory.create()

    workspace, distinct_id = _run("/api/workspace/", user=user)

    assert workspace.user_id == user.id
    assert distinct_id == str(user.pk)
    assert _run("/api/workspace/", user=user)[0] == workspace
    assert Workspace.objects.count() == 1


def test_non_api_paths_get_no_workspace_and_no_queries(db, django_assert_num_queries):
    user = UserFactory.create()

    with django_assert_num_queries(0):
        assert _run("/accounts/login/", user=user) == (None, None)
