import type { NextConfig } from "next";

// A production build without PostHog configured would silently ship with
// analytics off (NEXT_PUBLIC_* values are fixed at build time), so fail it.
if (
  process.env.NODE_ENV === "production" &&
  (!process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN ||
    !process.env.NEXT_PUBLIC_POSTHOG_HOST)
) {
  throw new Error(
    "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN and NEXT_PUBLIC_POSTHOG_HOST must be set for a production build.",
  );
}

const nextConfig: NextConfig = {
  reactCompiler: false,
};

export default nextConfig;
