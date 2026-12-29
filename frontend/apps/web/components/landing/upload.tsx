"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePdfUpload } from "@/hooks/use-pdf-upload";
import { track } from "@/lib/analytics";

const UploadDialog = dynamic(
  () => import("@/components/upload-dialog").then((m) => m.UploadDialog),
  { ssr: false },
);

/** How long the "ready" state shows before we open the workspace. */
const SUCCESS_BEAT_MS = 800;

const UploadContext = createContext<{
  openPicker: () => void;
  uploadFile: (file: File) => void;
} | null>(null);

/**
 * Owns the file input, upload state and dialog for the landing page. Pass the
 * page as `children`: it stays a Server Component and ships no JS.
 */
export function UploadProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const navTimer = useRef<number | undefined>(undefined);

  const { start, reset, phase, error, isBusy } = usePdfUpload({
    onSuccess: () => {
      navTimer.current = window.setTimeout(
        () => router.replace("/workspace"),
        SUCCESS_BEAT_MS,
      );
    },
  });

  useEffect(() => () => window.clearTimeout(navTimer.current), []);

  const openPicker = useCallback(() => {
    track("upload_clicked");
    if (isBusy) return;
    inputRef.current?.click();
  }, [isBusy]);

  const chooseAnother = useCallback(() => {
    reset();
    inputRef.current?.click();
  }, [reset]);

  const send = useCallback(
    (file: File) => {
      setFileName(file.name);
      void start(file);
    },
    [start],
  );

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) send(file);
    },
    [send],
  );

  const uploadFile = useCallback(
    (file: File) => {
      if (isBusy) return;
      track("upload_dropped");
      send(file);
    },
    [isBusy, send],
  );

  const value = useMemo(() => ({ openPicker, uploadFile }), [openPicker, uploadFile]);

  return (
    <UploadContext.Provider value={value}>
      {children}
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        hidden
        onChange={onFileChange}
      />
      {phase !== "idle" && (
        <UploadDialog
          phase={phase}
          fileName={fileName}
          error={error}
          onCancel={reset}
          onChooseAnother={chooseAnother}
        />
      )}
    </UploadContext.Provider>
  );
}

export function useUpload() {
  const ctx = useContext(UploadContext);
  if (!ctx) throw new Error("useUpload must be used inside UploadProvider");
  return ctx;
}

/** A `.btn` that opens the file picker. Must sit inside `UploadProvider`. */
export function UploadButton({
  children,
  small = false,
}: {
  children: ReactNode;
  small?: boolean;
}) {
  const { openPicker } = useUpload();
  return (
    <button
      className={small ? "btn sm" : "btn"}
      type="button"
      onClick={openPicker}
    >
      {children}
    </button>
  );
}
