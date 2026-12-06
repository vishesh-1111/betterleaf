import type { Metadata } from "next";
import { Suspense } from "react";
import { PostHogIdentify } from "@/components/posthog-identify";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import { fetchWorkspace } from "@/lib/workspace-server";

export const metadata: Metadata = {
  title: "Workspace | Betterleaf",
  robots: { index: false, follow: false },
};

async function WorkspaceData() {
  const workspace = await fetchWorkspace();
  return (
    <>
      <PostHogIdentify userId={workspace.user_id} />
      <WorkspaceLayout workspace={workspace} />
    </>
  );
}

export default function WorkspacePage() {
  return (
    <main className="h-full">
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center">
            <div style={{ color: "var(--muted)" }}>Loading…</div>
          </div>
        }
      >
        <WorkspaceData />
      </Suspense>
    </main>
  );
}
