from __future__ import annotations

from typing import TYPE_CHECKING

import pytest
from django.core.cache import cache

from betterleaf.users.tests.factories import UserFactory

if TYPE_CHECKING:
    from betterleaf.users.models import User


@pytest.fixture(autouse=True)
def _media_storage(settings, tmpdir) -> None:
    settings.MEDIA_ROOT = tmpdir.strpath


@pytest.fixture(autouse=True)
def _clear_cache() -> None:
    """Throttle counters live in the cache; don't leak them between tests."""
    cache.clear()


@pytest.fixture
def user(db) -> User:
    return UserFactory.create()
