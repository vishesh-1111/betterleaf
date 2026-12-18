"use client";

import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { Sidebar } from "./sidebar";
import { MiddlePane } from "./middle-pane";
import { PdfPreview } from "./preview/pdf-preview";
import { useProjectInit } from "@/hooks/use-project-init";
import { useDocumentStore } from "@/stores/document-store";
import type { WorkspaceDto } from "@/lib/api";
import Link from "next/link";
import { LeafMark } from "./leaf-mark";
import "@/styles/workspace.css";

export function WorkspaceLayout({ workspace }: { workspace: WorkspaceDto }) {
  useProjectInit(workspace);
  const initialized = useDocumentStore((s) => s.initialized);

  return (
    <div className="workspace flex h-full flex-col">
      <header className="ws-top">
        <Link href="/" className="ws-brand" aria-label="Betterleaf home">
          Betterlea
          <LeafMark />
        </Link>
      </header>

      {!initialized ? (
        <div className="flex h-full items-center justify-center">
          <div style={{ color: "var(--muted)" }}>Loading…</div>
        </div>
      ) : (
        <PanelGroup direction="horizontal" className="min-h-0 flex-1">
          <Panel defaultSize={15} minSize={10} maxSize={25}>
            <Sidebar />
          </Panel>

          <PanelResizeHandle className="resize-handle" />

          <Panel defaultSize={42.5} minSize={25}>
            <MiddlePane />
          </Panel>

          <PanelResizeHandle className="resize-handle" />

          <Panel defaultSize={42.5} minSize={25}>
            <PdfPreview />
          </Panel>
        </PanelGroup>
      )}
    </div>
  );
}
