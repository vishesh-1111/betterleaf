import {
  compilePreview,
  compileResume,
  createResume,
  patchResume,
} from "@/lib/api";
import { useDocumentStore } from "@/stores/document-store";

/** Save the file to the server if needed, then compile the saved copy. */
async function compileSaved(
  fileId: string,
  resumeId: string | undefined,
  name: string,
  content: string,
  savedTex: string | undefined,
) {
  let id = resumeId;
  if (id) {
    if (content !== savedTex) {
      await patchResume(id, { main_tex: content });
      useDocumentStore.setState((s) => ({
        files: s.files.map((f) =>
          f.id === fileId ? { ...f, savedTex: content } : f,
        ),
      }));
    }
  } else {
    const resume = await createResume(name, content);
    id = resume.id;
    useDocumentStore.setState((s) => ({
      files: s.files.map((f) => (f.id === fileId ? { ...f, resumeId: id } : f)),
    }));
  }
  return compileResume(id);
}

/**
 * Compile the active .tex file through the Django backend
 * (synchronous `POST /api/resumes/:id/compile/` -> latex service) and return the
 * PDF bytes. The current editor content is saved first so Django compiles
 * exactly what is on screen.
 */
export async function compileLatex(): Promise<Uint8Array> {
  const state = useDocumentStore.getState();
  const file =
    state.files.find((f) => f.id === state.activeFileId && f.type === "tex") ??
    state.files.find((f) => f.type === "tex");
  if (!file) throw new Error("No .tex file to compile");

  const content = file.content ?? "";
  const compilation = file.ephemeral
    ? await compilePreview(content)
    : await compileSaved(
        file.id,
        file.resumeId,
        file.name,
        content,
        file.savedTex,
      );

  const log = compilation.log ?? "";
  const errorLines = log
    .split("\n")
    .filter(
      (l) => l.includes("Error") || l.includes("!") || l.includes("Missing"),
    )
    .slice(0, 10)
    .join("\n");
  const summary = errorLines || log.slice(-1000);

  if (compilation.pdf_base64) {
    useDocumentStore
      .getState()
      .setCompileWarning(
        compilation.exit_status === 0
          ? null
          : `Compiled with errors (exit ${compilation.exit_status})\n\n${summary}`.trim(),
      );
    return Uint8Array.from(atob(compilation.pdf_base64), (c) =>
      c.charCodeAt(0),
    );
  }

  throw new Error(`Compilation failed\n\n${summary}`.trim());
}
