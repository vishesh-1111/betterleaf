"use client";

import posthog from "posthog-js";
import { useEffect } from "react";

/** Links the browser's anonymous PostHog id to the signed-in user (merges guest history). */
export function PostHogIdentify({ userId }: { userId: string | null }) {
  useEffect(() => {
    if (userId && posthog.get_distinct_id() !== userId) posthog.identify(userId);
  }, [userId]);
  return null;
}
