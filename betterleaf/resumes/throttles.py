"""Rate limits for the endpoints that spend LLM credits.

Callers fall into three tiers, each limited on its own identity:

* ``user``  – signed in; keyed by user id.
* ``guest`` – holds a guest workspace (``bl_session`` cookie); keyed by
  workspace id.
* ``anon``  – no identity yet (only reachable on the upload, which mints the
  workspace); keyed by IP. Clearing the cookie lands a caller here, so a guest
  can't dodge the guest limit by throwing their workspace away.

Rates live in ``REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]`` under
``<prefix>_<tier>``. Views using the same prefix share one budget per caller.
"""

from rest_framework.throttling import BaseThrottle
from rest_framework.throttling import SimpleRateThrottle


def caller_tier(request) -> tuple[str, str]:
    """``(tier, identity)`` for the request."""
    user = request.user
    if user is not None and user.is_authenticated:
        return "user", str(user.pk)
    workspace = getattr(request, "workspace", None)
    if workspace is not None:
        return "guest", str(workspace.id)
    return "anon", BaseThrottle().get_ident(request)


def _tier_throttle(prefix: str, tier: str) -> type[SimpleRateThrottle]:
    class TierThrottle(SimpleRateThrottle):
        scope = f"{prefix}_{tier}"

        def get_cache_key(self, request, view):
            caller, ident = caller_tier(request)
            if caller != tier:
                return None  # another tier's throttle handles this caller
            return self.cache_format % {"scope": self.scope, "ident": ident}

    TierThrottle.__name__ = f"{prefix.title()}{tier.title()}Throttle"
    return TierThrottle


def tier_throttles(prefix: str) -> list[type[SimpleRateThrottle]]:
    return [_tier_throttle(prefix, tier) for tier in ("user", "guest", "anon")]


# Whole-job LLM work: resume parsing and tailoring.
LLM_THROTTLES = tier_throttles("llm")
# The job-title call is tiny and fires beside every tailoring request, so it
# gets its own, looser budget instead of eating the one above.
TITLE_THROTTLES = tier_throttles("title")


class CompilePreviewThrottle(SimpleRateThrottle):
    """Stateless, unauthenticated compiles (the blog's live template editor).

    Keyed by IP only: there is no workspace or login to key on, and a signed-in
    visitor must not get a bigger budget for the same unauthenticated call.
    """

    scope = "compile_preview"

    def get_cache_key(self, request, view):
        return self.cache_format % {
            "scope": self.scope,
            "ident": BaseThrottle().get_ident(request),
        }
