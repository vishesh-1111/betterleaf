import logging

import pytest

from betterleaf import analytics


@pytest.fixture(autouse=True)
def _fresh_client(monkeypatch):
    monkeypatch.setattr(analytics, "_client", None)
    monkeypatch.setattr(analytics, "_warned_missing_token", False)


def test_missing_token_logs_an_error_once(settings, caplog):
    settings.POSTHOG_PROJECT_TOKEN = ""
    with caplog.at_level(logging.ERROR, logger="betterleaf.analytics"):
        analytics.capture("u1", "evt")
        analytics.capture("u1", "evt")
    errors = [r for r in caplog.records if "POSTHOG_PROJECT_TOKEN is not set" in r.message]
    assert len(errors) == 1


def test_rejected_batch_logs_an_error(settings, caplog):
    settings.POSTHOG_HOST = "https://ph.example"
    with caplog.at_level(logging.ERROR, logger="betterleaf.analytics"):
        analytics._on_upload_error(RuntimeError("401 invalid key"), [{}, {}])
    assert "rejected 2 event(s)" in caplog.text
    assert "401 invalid key" in caplog.text
    assert "https://ph.example" in caplog.text


def test_client_is_built_with_the_error_hook(settings):
    settings.POSTHOG_PROJECT_TOKEN = "phc_test"
    client = analytics._get_client()
    assert client is not None
    assert client.on_error is analytics._on_upload_error
