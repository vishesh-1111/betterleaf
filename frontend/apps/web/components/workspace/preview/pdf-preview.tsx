"use client";

import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  FileTextIcon,
  AlertCircleIcon,
  LoaderIcon,
  RefreshCwIcon,
  MinusIcon,
  PlusIcon,
  DownloadIcon,
  WandSparklesIcon,
} from "lucide-react";
import { useDocumentStore } from "@/stores/document-store";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { autofitResume, checkAuthentication } from "@/lib/api";
import { toPayload } from "@/lib/resume-data";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { compileLatex } from "@/lib/latex-compiler";

const ZOOM_OPTIONS = [
  { value: "0.5", label: "50%" },
  { value: "0.75", label: "75%" },
  { value: "1", label: "100%" },
  { value: "1.25", label: "125%" },
  { value: "1.5", label: "150%" },
  { value: "2", label: "200%" },
  { value: "3", label: "300%" },
  { value: "4", label: "400%" },
];

const PdfViewer = dynamic(
  () => import("./pdf-viewer").then((mod) => mod.PdfViewer),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <LoaderIcon className="size-6 animate-spin text-muted-foreground" />
      </div>
    ),
  },
);

export function PdfPreview() {
  const pdfData = useDocumentStore((s) => s.pdfData);
  const compileError = useDocumentStore((s) => s.compileError);
  const compileWarning = useDocumentStore((s) => s.compileWarning);
  const isCompiling = useDocumentStore((s) => s.isCompiling);
  const isSaving = useDocumentStore((s) => s.isSaving);
  const setPdfData = useDocumentStore((s) => s.setPdfData);
  const setCompileError = useDocumentStore((s) => s.setCompileError);
  const setIsCompiling = useDocumentStore((s) => s.setIsCompiling);
  const files = useDocumentStore((s) => s.files);
  const activeFileId = useDocumentStore((s) => s.activeFileId);
  const content = files.find((f) => f.id === activeFileId)?.content ?? "";
  const requestJumpToPosition = useDocumentStore(
    (s) => s.requestJumpToPosition,
  );

  const [pdfError, setPdfError] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState<number>(1.0);
  const hasInitialCompile = useRef(false);
  const initialized = useDocumentStore((s) => s.initialized);
  const compileRequestId = useDocumentStore((s) => s.compileRequestId);

  const handleTextClick = useCallback(
    (text: string) => {
      let index = content.indexOf(text);

      if (index === -1) {
        const cleanText = text.replace(/[{}\\$]/g, "");
        if (cleanText.length > 2) {
          index = content.indexOf(cleanText);
        }
      }

      if (index === -1 && text.length > 5) {
        const words = text.split(/\s+/).filter((w) => w.length > 3);
        for (const word of words) {
          index = content.indexOf(word);
          if (index !== -1) break;
        }
      }

      if (index !== -1) {
        requestJumpToPosition(index);
      }
    },
    [content, requestJumpToPosition],
  );

  useEffect(() => {
    if (hasInitialCompile.current) return;
    if (!initialized) return;
    if (pdfData || isCompiling || compileError) return;

    hasInitialCompile.current = true;

    const compile = async () => {
      setIsCompiling(true);
      try {
        const data = await compileLatex();
        setPdfData(data);
      } catch (error) {
        setCompileError(
          error instanceof Error ? error.message : "Compilation failed",
        );
      } finally {
        setIsCompiling(false);
      }
    };
    compile();
  }, [
    initialized,
    pdfData,
    isCompiling,
    compileError,
    setIsCompiling,
    setPdfData,
    setCompileError,
  ]);

  // Recompile whenever an external actor (e.g. the AI assistant completing a
  // turn) bumps the compile request counter.
  useEffect(() => {
    if (compileRequestId === 0) return;
    const compile = async () => {
      setIsCompiling(true);
      try {
        const data = await compileLatex();
        setPdfData(data);
      } catch (error) {
        setCompileError(
          error instanceof Error ? error.message : "Compilation failed",
        );
      } finally {
        setIsCompiling(false);
      }
    };
    compile();
  }, [compileRequestId, setIsCompiling, setPdfData, setCompileError]);

  const zoomIn = () => setScale((s) => Math.min(4, s + 0.1));
  const zoomOut = () => setScale((s) => Math.max(0.25, s - 0.1));

  const handleDownload = () => {
    if (!pdfData) return;
    const blob = new Blob([new Uint8Array(pdfData)], {
      type: "application/pdf",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "document.pdf";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Auth-gated download entry point: if authenticated, download immediately;
  // otherwise kick off the Google OAuth flow and resume on return.
  // TEMP: auth gate disabled — download directly. Restore the
  // checkAuthentication()/googleLoginUrl() flow to re-enable.
  const handleDownloadClick = async () => {
    track("resume_downloaded");
    handleDownload();
  };

  // Resume a download that was interrupted by the OAuth redirect. After
  // Django logs the user in it redirects back with `?download=true`; the
  // in-memory PDF is gone, so we recompile before downloading. We wait for
  // project init so the files are loaded from the backend first.
  useEffect(() => {
    if (!initialized) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("download") !== "true") return;

    // Remove the flag immediately so refreshes don't re-trigger a download.
    const url = new URL(window.location.href);
    url.searchParams.delete("download");
    window.history.replaceState({}, "", url.toString());

    (async () => {
      if (!(await checkAuthentication())) return;

      let data = useDocumentStore.getState().pdfData;
      if (!data) {
        setIsCompiling(true);
        try {
          data = await compileLatex();
          setPdfData(data);
        } catch (error) {
          setCompileError(
            error instanceof Error ? error.message : "Compilation failed",
          );
          return;
        } finally {
          setIsCompiling(false);
        }
      }

      const blob = new Blob([new Uint8Array(data)], {
        type: "application/pdf",
      });
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = "document.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    })();
  }, [initialized, setIsCompiling, setPdfData, setCompileError]);

  const handleLoadSuccess = (pages: number) => {
    setNumPages(pages);
  };

  const handleScaleChange = (newScale: number) => {
    setScale(newScale);
  };

  const handleCompile = async () => {
    if (isCompiling) return;
    setIsCompiling(true);
    setPdfError(null);
    try {
      const data = await compileLatex();
      setPdfData(data);
    } catch (error) {
      setCompileError(
        error instanceof Error ? error.message : "Compilation failed",
      );
    } finally {
      setIsCompiling(false);
    }
  };

  const handleAutofit = async () => {
    const state = useDocumentStore.getState();
    const file = state.files.find((f) => f.id === state.activeFileId);
    if (!file?.resumeId || isCompiling) return;
    setIsCompiling(true);
    setPdfError(null);
    try {
      const { resume } = await autofitResume(
        file.resumeId,
        file.draft ? toPayload(file.draft) : undefined,
      );
      useDocumentStore.setState((s) => ({
        files: s.files.map((f) =>
          f.id === file.id
            ? {
                ...f,
                content: resume.main_tex,
                savedTex: resume.main_tex,
                structuredData: resume.structured_data,
              }
            : f,
        ),
      }));
      setPdfData(await compileLatex());
    } catch (error) {
      setCompileError(
        error instanceof Error ? error.message : "Autofit failed",
      );
    } finally {
      setIsCompiling(false);
    }
  };

  const renderContent = () => {
    if (compileError) {
      return (
        <div
          className="flex flex-1 flex-col items-center justify-center p-8"
          style={{ background: "var(--surface)" }}
        >
          <AlertCircleIcon
            className="mb-4 size-12"
            style={{ color: "var(--leaf)" }}
          />
          <h2
            className="display mb-2 text-lg"
            style={{ color: "var(--muted)" }}
          >
            Compilation error
          </h2>
          <p
            className="max-w-md text-center text-sm"
            style={{ color: "var(--muted)" }}
          >
            {compileError}
          </p>
        </div>
      );
    }

    if (!pdfData) {
      return (
        <div
          className="flex flex-1 flex-col items-center justify-center p-8"
          style={{ background: "var(--surface)" }}
        >
          <FileTextIcon
            className="mb-4 size-16"
            style={{ color: "var(--muted-2)" }}
          />
          <h2
            className="display mb-2 text-lg"
            style={{ color: "var(--muted)" }}
          >
            Your PDF appears here
          </h2>
          <p className="text-center text-sm" style={{ color: "var(--muted)" }}>
            Edit the LaTeX on the left — or ask the AI — and the preview updates
            as you type.
          </p>
        </div>
      );
    }

    if (pdfError) {
      return (
        <div
          className="flex flex-1 flex-col items-center justify-center p-8"
          style={{ background: "var(--surface)" }}
        >
          <AlertCircleIcon
            className="mb-4 size-12"
            style={{ color: "var(--leaf)" }}
          />
          <h2
            className="display mb-2 text-lg"
            style={{ color: "var(--muted)" }}
          >
            Couldn&apos;t load your PDF
          </h2>
          <p
            className="max-w-md text-center text-sm"
            style={{ color: "var(--muted)" }}
          >
            {pdfError}
          </p>
        </div>
      );
    }

    return (
      <>
        {compileWarning && (
          <div
            className="flex items-start gap-2 border-b px-3 py-2 text-xs"
            style={{ color: "var(--muted)", background: "var(--surface)" }}
            title={compileWarning}
          >
            <AlertCircleIcon
              className="mt-0.5 size-4 shrink-0"
              style={{ color: "var(--leaf)" }}
            />
            <span className="line-clamp-2 whitespace-pre-wrap">
              {compileWarning}
            </span>
          </div>
        )}
        <PdfViewer
          data={pdfData}
          scale={scale}
          onError={setPdfError}
          onLoadSuccess={handleLoadSuccess}
          onScaleChange={handleScaleChange}
          onTextClick={handleTextClick}
        />
      </>
    );
  };

  return (
    <div
      className="flex h-full flex-col"
      style={{ background: "var(--surface)" }}
    >
      <div
        className="flex h-11 items-center justify-between border-b px-2"
        style={{ background: "var(--surface)", borderColor: "var(--ink)" }}
      >
        <div className="flex items-center gap-1.5">
          {isSaving && (
            <>
              <LoaderIcon
                className="size-3.5 animate-spin"
                style={{ color: "var(--muted)" }}
              />
              <span className="text-xs" style={{ color: "var(--muted)" }}>
                Saving...
              </span>
            </>
          )}
          {!isSaving && isCompiling && (
            <>
              <LoaderIcon
                className="size-3.5 animate-spin"
                style={{ color: "var(--muted)" }}
              />
              <span className="text-xs" style={{ color: "var(--muted)" }}>
                Compiling...
              </span>
            </>
          )}
          {!isSaving && !isCompiling && pdfData && (
            <>
              <span
                className="text-xs"
                style={{ color: "var(--leaf)", fontWeight: 600 }}
              >
                Ready
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="size-6"
                onClick={handleCompile}
              >
                <RefreshCwIcon className="size-3.5" />
              </Button>
            </>
          )}
          {!isSaving && !isCompiling && compileError && (
            <>
              <span className="text-xs" style={{ color: "var(--leaf)" }}>
                Error
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="size-6"
                onClick={handleCompile}
              >
                <RefreshCwIcon className="size-3.5" />
              </Button>
            </>
          )}
        </div>

        {pdfData && (
          <div className="flex items-center gap-0.5">
            <span className="mr-2 text-xs" style={{ color: "var(--muted)" }}>
              {numPages} {numPages === 1 ? "page" : "pages"}
            </span>
            {numPages > 1 && (
              <Button
                variant="ghost"
                size="sm"
                className="mr-1 h-6 gap-1 px-2 text-xs"
                onClick={handleAutofit}
                disabled={isCompiling}
                title="Adjust spacing and size to fit one page"
              >
                <WandSparklesIcon className="size-3.5" />
                Autofit
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="size-6"
              onClick={zoomOut}
              disabled={scale <= 0.25}
            >
              <MinusIcon className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-6"
              onClick={zoomIn}
              disabled={scale >= 4}
            >
              <PlusIcon className="size-3.5" />
            </Button>
            <Select
              value={scale.toString()}
              onValueChange={(v) => setScale(Number(v))}
            >
              <SelectTrigger size="sm" className="h-6! w-auto text-xs">
                <SelectValue>{Math.round(scale * 100)}%</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {ZOOM_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="mx-0.5 h-4 w-px bg-border" />
            <Button
              size="sm"
              className="ml-1 h-7 gap-1.5 px-3 text-xs font-bold text-white shadow-sm hover:brightness-110"
              style={{ background: "var(--leaf)" }}
              onClick={handleDownloadClick}
              title="Download PDF"
            >
              <DownloadIcon className="size-4" />
              Download
            </Button>
          </div>
        )}
      </div>

      {renderContent()}
    </div>
  );
}
