from __future__ import annotations

from unittest.mock import MagicMock

from django.contrib.auth.models import AnonymousUser
from django.contrib.messages.middleware import MessageMiddleware
from django.contrib.sessions.middleware import SessionMiddleware
from django.test import RequestFactory

from betterleaf.resumes.auth import get_user_workspace
from betterleaf.resumes.auth import read_token
from betterleaf.users.adapters import AccountAdapter
from betterleaf.users.adapters import SocialAccountAdapter
from betterleaf.users.tests.factories import UserFactory


def _anonymous_request():
    request = RequestFactory().get("/")
    request.user = AnonymousUser()
    return request


def _post_login(settings, adapter):
    request = RequestFactory().get("/accounts/google/login/callback/")
    SessionMiddleware(lambda r: None).process_request(request)
    MessageMiddleware(lambda r: None).process_request(request)
    request.session.save()
    user = UserFactory.create()
    response = adapter.post_login(
        request,
        user,
        email_verification="none",
        signal_kwargs={},
        email=user.email,
        signup=True,
        redirect_url=None,
    )
    return response, user


def test_post_login_swaps_bl_session_to_user_token(settings, db):
    settings.FRONTEND_URL = "http://localhost:3000"
    adapter = AccountAdapter()

    response, user = _post_login(settings, adapter)

    assert response.status_code == 302
    assert response["Location"].startswith("http://localhost:3000/?download=true")
    morsel = response.cookies["bl_session"]
    assert morsel["httponly"]
    assert read_token(morsel.value) == {
        "workspace_id": str(get_user_workspace(user).id),
        "user_id": str(user.pk),
    }


def test_login_redirect_carries_merge_user_for_the_logged_in_user(settings, db):
    settings.FRONTEND_URL = "http://localhost:3000"
    user = UserFactory.create()
    request = RequestFactory().get("/")
    request.user = user

    login = AccountAdapter().get_login_redirect_url(request)
    signup = AccountAdapter().get_signup_redirect_url(request)

    expected = f"http://localhost:3000/?download=true&merge_user={user.pk}"
    assert login == expected
    assert signup == expected


def test_get_login_redirect_url(settings):
    settings.FRONTEND_URL = "http://localhost:3000"
    adapter = AccountAdapter()

    url = adapter.get_login_redirect_url(_anonymous_request())

    assert url == "http://localhost:3000/?download=true"


def test_get_login_redirect_url_strips_trailing_slash(settings):
    settings.FRONTEND_URL = "http://localhost:3000/"
    adapter = AccountAdapter()

    url = adapter.get_login_redirect_url(_anonymous_request())

    assert url == "http://localhost:3000/?download=true"


def test_get_signup_redirect_url(settings):
    settings.FRONTEND_URL = "http://localhost:3000"
    adapter = AccountAdapter()

    url = adapter.get_signup_redirect_url(_anonymous_request())

    assert url == "http://localhost:3000/?download=true"


def test_get_signup_redirect_url_strips_trailing_slash(settings):
    settings.FRONTEND_URL = "http://localhost:3000/"
    adapter = AccountAdapter()

    url = adapter.get_signup_redirect_url(_anonymous_request())

    assert url == "http://localhost:3000/?download=true"


def test_get_connect_redirect_url(settings):
    settings.FRONTEND_URL = "http://localhost:3000"
    adapter = SocialAccountAdapter()
    request = MagicMock()
    socialaccount = MagicMock()

    url = adapter.get_connect_redirect_url(request, socialaccount)

    assert url == "http://localhost:3000/?download=true"


def test_get_connect_redirect_url_strips_trailing_slash(settings):
    settings.FRONTEND_URL = "http://localhost:3000/"
    adapter = SocialAccountAdapter()

    url = adapter.get_connect_redirect_url(MagicMock(), MagicMock())

    assert url == "http://localhost:3000/?download=true"
