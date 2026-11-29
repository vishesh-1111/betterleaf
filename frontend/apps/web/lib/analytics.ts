import posthog from "posthog-js";

const enabled = Boolean(
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN &&
    process.env.NEXT_PUBLIC_POSTHOG_HOST,
);

/** Send an analytics event. Does nothing when PostHog isn't configured, and
 * never throws, so tracking can't break the app. */
export function track(event: string, properties?: Record<string, unknown>) {
  if (!enabled || typeof window === "undefined") return;
  try {
    posthog.capture(event, properties);
  } catch {
    // Analytics must never interfere with the app.
  }
}
