import { Suspense } from "react";
import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import { fetchWorkspace } from "@/lib/workspace-server";

async function WorkspaceData() {
  const workspace = await fetchWorkspace();
  return <WorkspaceLayout workspace={workspace} />;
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
