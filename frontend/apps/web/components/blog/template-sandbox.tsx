"use client";

import { useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { LatexEditor } from "@/components/workspace/editor/latex-editor";
import { PdfPreview } from "@/components/workspace/preview/pdf-preview";
import { useIsMobile } from "@/hooks/use-mobile";
import { useDocumentStore } from "@/stores/document-store";
import "@/styles/workspace.css";

const SANDBOX_FILE_ID = "template-sandbox";

/** What the store looks like before any workspace has been loaded. */
const EMPTY_STATE = {
  files: [],
  activeFileId: "",
  pdfData: null,
  compileError: null,
  compileWarning: null,
  isCompiling: false,
  isSaving: false,
  initialized: false,
  compileRequestId: 0,
  compileQueued: false,
} as const;

/**
 * Live LaTeX editor + PDF preview seeded with a template, reusing the
 * workspace's editor, preview and compile pipeline. The shared document store
 * is reset on the way in and out so a visitor's real workspace is never mixed
 * with the sample. The file is `ephemeral`: edits are never autosaved and
 * compiles go through the stateless `compile-preview` endpoint, so visiting
 * the page creates no workspace or resume.
 */
export function TemplateSandbox({
  tex,
  fileName,
}: {
  tex: string;
  fileName: string;
}) {
  const [ready, setReady] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    useDocumentStore.setState({
      ...EMPTY_STATE,
      files: [
        {
          id: SANDBOX_FILE_ID,
          name: fileName,
          type: "tex",
          ephemeral: true,
          content: tex,
          dataStatus: "idle",
        },
      ],
      activeFileId: SANDBOX_FILE_ID,
      initialized: true,
    });
    setReady(true);
    return () => {
      setReady(false);
      useDocumentStore.setState({ ...EMPTY_STATE, files: [] });
    };
  }, [tex, fileName]);

  return (
    <div className="workspace h-full">
      {ready && (
        <PanelGroup direction={isMobile ? "vertical" : "horizontal"}>
          <Panel defaultSize={50} minSize={25}>
            <LatexEditor />
          </Panel>
          <PanelResizeHandle className="resize-handle" />
          <Panel defaultSize={50} minSize={25}>
            <PdfPreview />
          </Panel>
        </PanelGroup>
      )}
    </div>
  );
}
