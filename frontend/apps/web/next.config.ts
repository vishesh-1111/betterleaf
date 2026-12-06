import type { NextConfig } from "next";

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
