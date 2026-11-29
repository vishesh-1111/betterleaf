import posthog from "posthog-js";

const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

// Without both variables PostHog stays off and the app runs normally.
if (token && host) {
  posthog.init(token, {
    api_host: host,
    // Opts in to current defaults, including automatic page views on route changes.
    defaults: "2026-08-30",
    capture_exceptions: true,
    // Session replay also needs "Record user sessions" switched on in the
    // PostHog project settings.
    disable_session_recording: false,
    debug: process.env.NODE_ENV === "development",
  });
}
