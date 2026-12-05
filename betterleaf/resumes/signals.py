from __future__ import annotations

import typing

from allauth.account.signals import user_logged_in
from allauth.account.signals import user_signed_up
from django.dispatch import receiver

from betterleaf import analytics
from betterleaf.resumes.auth import GUEST_COOKIE_NAME
from betterleaf.resumes.auth import claim_guest_workspace
from betterleaf.resumes.auth import get_guest_workspace

if typing.TYPE_CHECKING:
    from django.http import HttpRequest


@receiver(user_logged_in)
def claim_anonymous_workspace(
    sender: object,
    request: HttpRequest,
    user: object,
    **kwargs: typing.Any,
) -> None:
    """Attach the guest workspace carried by the browser to the user who just
    logged in, so in-progress work isn't stranded behind the ``bl_session``
    cookie once requests resolve to the signed-in user's workspace.
    """
    guest = get_guest_workspace(request.COOKIES.get(GUEST_COOKIE_NAME))
    if guest is not None:
        claim_guest_workspace(guest, user)


@receiver(user_logged_in)
def set_person_properties(
    sender: object,
    request: HttpRequest,
    user: object,
    **kwargs: typing.Any,
) -> None:
    """Keep the PostHog person's email and name current."""
    analytics.capture(
        str(user.pk),
        "$set",
        {"$set": {"email": user.email, "name": user.name or None}},
    )


@receiver(user_signed_up)
def track_signup(sender: object, request: HttpRequest, user: object, **kwargs: typing.Any) -> None:
    """Count a new account."""
    analytics.capture(str(user.pk), "user_signed_up")
