from unittest import mock

import pytest
from django.core.cache import cache
from rest_framework.test import APIClient
from rest_framework.throttling import SimpleRateThrottle

from betterleaf.resumes.models import Compilation
from betterleaf.resumes.models import Resume
from betterleaf.resumes.models import Workspace
from betterleaf.resumes.services.compiler import LatexCompileError
from betterleaf.users.tests.factories import UserFactory

URL = "/api/compile-preview/"
COMPILE = "betterleaf.resumes.views.compile_latex"


@pytest.fixture(autouse=True)
def _isolated(monkeypatch):
    cache.clear()
    monkeypatch.setitem(SimpleRateThrottle.THROTTLE_RATES, "compile_preview", "3/hour")
    yield
    cache.clear()


def _post(client, tex="\\documentclass{article}\\begin{document}Hi\\end{document}"):
    return client.post(URL, {"tex": tex}, format="json")


def test_compiles_without_any_session(db):
    with mock.patch(COMPILE, return_value=(0, "ok", b"%PDF-1.4")) as compile_:
        res = _post(APIClient())
    assert res.status_code == 200
    assert res.json() == {
        "exit_status": 0,
        "log": "ok",
        "pdf_base64": "JVBERi0xLjQ=",
    }
    compile_.assert_called_once()


def test_persists_nothing_and_sets_no_cookie(db):
    with mock.patch(COMPILE, return_value=(0, "", b"%PDF")):
        res = _post(APIClient())
    assert not res.cookies
    assert not Workspace.objects.exists()
    assert not Resume.objects.exists()
    assert not Compilation.objects.exists()


def test_partial_pdf_with_errors_is_still_returned(db):
    with mock.patch(COMPILE, return_value=(1, "! Undefined control sequence", b"%PDF")):
        body = _post(APIClient()).json()
    assert body["exit_status"] == 1
    assert body["pdf_base64"]


def test_no_pdf_returns_empty_string(db):
    with mock.patch(COMPILE, return_value=(1, "! Emergency stop", None)):
        body = _post(APIClient()).json()
    assert body["pdf_base64"] == ""


def test_signed_in_user_needs_no_csrf_token(db):
    client = APIClient(enforce_csrf_checks=True)
    client.force_login(UserFactory())
    with mock.patch(COMPILE, return_value=(0, "", b"%PDF")):
        assert _post(client).status_code == 200


@pytest.mark.parametrize("tex", ["", "   \n"])
def test_blank_document_is_rejected(db, tex):
    with mock.patch(COMPILE) as compile_:
        assert _post(APIClient(), tex).status_code == 400
    compile_.assert_not_called()


def test_oversized_document_is_rejected(db):
    with mock.patch(COMPILE) as compile_:
        assert _post(APIClient(), "x" * 100_001).status_code == 400
    compile_.assert_not_called()


def test_compiler_outage_is_503(db):
    with mock.patch(COMPILE, side_effect=LatexCompileError("down")):
        res = _post(APIClient())
    assert res.status_code == 503
    assert res.json() == {"detail": "Compiler unavailable."}


def test_limited_per_ip_regardless_of_login(db):
    with mock.patch(COMPILE, return_value=(0, "", b"%PDF")):
        assert [_post(APIClient()).status_code for _ in range(3)] == [200] * 3
        # A fresh client on the same IP shares the budget, signed in or not.
        user_client = APIClient()
        user_client.force_login(UserFactory())
        assert _post(user_client).status_code == 429
        assert _post(APIClient(REMOTE_ADDR="10.0.0.9")).status_code == 200
