from unittest import mock

import pytest
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework.test import APIClient
from rest_framework.throttling import SimpleRateThrottle

from betterleaf.resumes.models import Workspace
from betterleaf.users.tests.factories import UserFactory

UPLOAD = "/api/upload-pdf/"
TITLE = "/api/job-title/"


@pytest.fixture(autouse=True)
def _isolated(monkeypatch):
    cache.clear()
    rates = {
        "llm_user": "3/day",
        "llm_guest": "2/day",
        "llm_anon": "1/day",
        "title_user": "3/day",
        "title_guest": "2/day",
        "title_anon": "1/day",
    }
    for scope, rate in rates.items():
        monkeypatch.setitem(SimpleRateThrottle.THROTTLE_RATES, scope, rate)
    with mock.patch("betterleaf.resumes.views.parse_and_create_master.delay") as delay:
        delay.return_value = mock.Mock(id="task-1")
        yield
    cache.clear()


def _upload(client):
    pdf = SimpleUploadedFile("r.pdf", b"%PDF-1.4\n", content_type="application/pdf")
    return client.post(UPLOAD, {"file": pdf}, format="multipart")


def test_anonymous_caller_is_limited_by_ip(db):
    assert _upload(APIClient()).status_code == 201
    # New client = no cookie, same IP: falls into the anon tier and is stopped.
    assert _upload(APIClient()).status_code == 429


def test_anonymous_callers_on_other_ips_are_independent(db):
    assert _upload(APIClient(REMOTE_ADDR="10.0.0.1")).status_code == 201
    assert _upload(APIClient(REMOTE_ADDR="10.0.0.2")).status_code == 201


def test_guest_with_workspace_uses_the_guest_limit(db):
    client = APIClient()
    assert _upload(client).status_code == 201  # anon tier: mints the workspace
    # The cookie now identifies a workspace, so the guest budget (2) applies.
    assert _upload(client).status_code == 200
    assert _upload(client).status_code == 200
    assert _upload(client).status_code == 429


def test_signed_in_user_uses_the_user_limit(db):
    client = APIClient()
    client.force_login(UserFactory())
    statuses = [_upload(client).status_code for _ in range(4)]
    assert statuses == [200, 200, 200, 429]


def test_budget_is_per_caller(db):
    first, second = APIClient(), APIClient()
    first.force_login(UserFactory())
    second.force_login(UserFactory())
    for _ in range(3):
        _upload(first)
    assert _upload(first).status_code == 429
    assert _upload(second).status_code in {200, 201}


def test_job_title_has_its_own_budget(db):
    user = UserFactory()
    Workspace.objects.create(user=user)
    client = APIClient()
    client.force_login(user)
    with mock.patch(
        "betterleaf.resumes.services.job_title.post_deepseek_chat",
        return_value={"title": "Engineer"},
    ):
        for _ in range(3):
            assert client.post(TITLE, {"job_text": "x"}, format="json").status_code == 200
        assert client.post(TITLE, {"job_text": "x"}, format="json").status_code == 429
    # The title budget doesn't spend the upload/tailoring one.
    assert _upload(client).status_code != 429
