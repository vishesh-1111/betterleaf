import posthog from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

function consumeMergeUser(): string | null {
  const url = new URL(window.location.href);
  const id = url.searchParams.get("merge_user");
  if (id === null) return null;
  url.searchParams.delete("merge_user");
  window.history.replaceState(window.history.state, "", url);
  return id || null;
}

const mergeUser = consumeMergeUser();

if (!token || !host) {
  console.error(
    "PostHog is disabled: set NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN and NEXT_PUBLIC_POSTHOG_HOST.",
  );
} else {
  posthog.init(token, {
    api_host: host,
    defaults: "2026-08-30",
    capture_exceptions: true,
    disable_session_recording: false,
    debug: process.env.NODE_ENV === "development",
  });

  if (mergeUser) {
    const previousUserId = posthog.get_property("$user_id");
    if (typeof previousUserId === "string" && previousUserId !== mergeUser) {
      posthog.reset();
    }
    posthog.identify(mergeUser);
  }
}
