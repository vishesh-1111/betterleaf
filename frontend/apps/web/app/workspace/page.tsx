"use client";

import { WorkspaceLayout } from "@/components/workspace/workspace-layout";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

export default function WorkspacePage() {
  useKeyboardShortcuts();

  return (
    <main className="h-full">
      <WorkspaceLayout />
    </main>
  );
}
