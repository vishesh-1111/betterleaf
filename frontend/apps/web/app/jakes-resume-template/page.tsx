import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { TemplateSandbox } from "@/components/blog/template-sandbox";
import { LeafMark } from "@/components/workspace/leaf-mark";
import { SITE_NAME } from "@/lib/site";
import "@/styles/workspace.css";

const TITLE = "Jake's Resume template (LaTeX), edit it live";
const DESCRIPTION =
  "A free copy of Jake's Resume, the clean one-page LaTeX template. Edit the source on the left and see the PDF update on the right, no install needed.";
const URL_PATH = "/jakes-resume-template";

export const metadata: Metadata = {
  title: `${TITLE} | ${SITE_NAME}`,
  description: DESCRIPTION,
  alternates: { canonical: URL_PATH },
  openGraph: {
    type: "article",
    url: URL_PATH,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const TEMPLATE_TEX = fs.readFileSync(
  path.join(process.cwd(), "content", "templates", "jakes-resume.tex"),
  "utf8",
);

export default function JakesResumeTemplatePage() {
  return (
    <main>
      <div className="workspace flex h-dvh flex-col">
        <header className="ws-top gap-4">
          <Link href="/" className="ws-brand" aria-label="Betterleaf home">
            Betterlea
            <LeafMark />
          </Link>
          <h1 className="ml-2 truncate font-semibold text-[var(--chalk)] text-base">
            Jake&apos;s Resume template
          </h1>
          <Link href="/" className="btn-pill ml-auto shrink-0">
            Upload your resume
          </Link>
        </header>
        <div className="min-h-0 flex-1">
          <TemplateSandbox tex={TEMPLATE_TEX} fileName="jakes-resume.tex" />
        </div>
      </div>
      <p className="px-6 py-4 text-neutral-600 text-sm">
        Based on the open-source{" "}
        <a
          href="https://github.com/sb2nov/resume"
          rel="noopener noreferrer"
          className="underline"
        >
          Jake&apos;s Resume
        </a>{" "}
        (MIT), ported to compile with pdfLaTeX. Edit the LaTeX, then download
        the PDF from the preview.
      </p>
    </main>
  );
}
