"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LaTeXLine } from "@/components/latex-line";

/* ------------------------------------------------------------------ *
 * Interactive "Fit to one page" demo — mirrors the vanilla JS in the
 * original static page. Shows the LaTeX source with highlighted edits
 * and a live one/two page pill toggle.
 * ------------------------------------------------------------------ */

const B1L =
  "Cut orders API p95 latency from 840 ms to 210 ms by adding read-through caching, removing N+1 queries, and tuning connection pooling across all services.";
const B1S =
  "Cut orders API p95 latency from 840 ms to 210 ms with read-through caching and N+1 query fixes.";
const B2L =
  "Led migration of 140 services to Kubernetes with zero-downtime cutovers and replaced noisy alerts with SLO burn-rate alerts.";
const B2S = "Led migration of 140 services to Kubernetes with zero-downtime cutovers.";
const B3 = "Mentored four engineers and ran weekly design reviews.";

interface Line {
  text: string;
  changed: boolean;
}

function sourceLines(fit: boolean): Line[] {
  const a: Line[] = [
    { text: String.raw`\section{Experience}`, changed: false },
    { text: String.raw`\resumeSubheading`, changed: false },
    { text: String.raw`  {Senior Software Engineer}{2022 -- Present}`, changed: false },
    { text: String.raw`  {Acme Cloud}{Remote}`, changed: false },
    { text: String.raw`\resumeItemListStart`, changed: false },
    { text: String.raw`  \resumeItem{` + (fit ? B1S : B1L) + `}`, changed: fit },
    { text: String.raw`  \resumeItem{` + (fit ? B2S : B2L) + `}`, changed: fit },
    { text: String.raw`  \resumeItem{` + B3 + `}`, changed: false },
    { text: String.raw`\resumeItemListEnd`, changed: false },
  ];
  if (fit) a.push({ text: String.raw`\vspace{-6pt}`, changed: true });
  a.push({ text: String.raw`\section{Education}`, changed: false });
  a.push({ text: String.raw`% ... Education, then \section{Skills}`, changed: false });
  return a;
}

export function StudioMock() {
  const [fit, setFit] = useState(false);
  const [highlight, setHighlight] = useState(false);
  const touched = useRef(false);
  const hlTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      if (!touched.current) setFit(true);
    }, 2600);
    return () => clearTimeout(t);
  }, []);

  const toggle = useCallback(() => {
    touched.current = true;
    setFit((f) => !f);
    setHighlight(true);
    clearTimeout(hlTimer.current);
    hlTimer.current = window.setTimeout(() => setHighlight(false), 1600);
  }, []);

  const lines = sourceLines(fit);
  const p1 = fit ? B1S : B1L;
  const p2 = fit ? B2S : B2L;

  return (
    <div className="studio" aria-label="Example of the Betterleaf editor fitting a resume onto one page">
      <div className="s-bar">
        <span className="s-tab">resume.tex</span>
        <span className="s-right">
          <span className={`pill${fit ? " ok" : ""}`}>{fit ? "1 page" : "2 pages"}</span>
          <span className="fake-btn" aria-hidden="true">PDF</span>
          <span className="fake-btn" aria-hidden="true">.tex</span>
        </span>
      </div>
      <div className="s-body">
        <div className="left">
          <div className="code" aria-label="LaTeX source">
            {lines.map((line, i) => (
              <div key={i} className={`ln${line.changed ? " chg" : ""}`}>
                <span className="no">{i + 1}</span>
                <span className="tx">
                  <LaTeXLine text={line.text} />
                </span>
              </div>
            ))}
          </div>
          <div className="ai">
            <p>
              {fit ? (
                <><b>Shortened two bullets and tightened spacing.</b> Compiled: 1 page.</>
              ) : (
                <><b>Compiled: 2 pages.</b> The Skills section spills onto page 2.</>
              )}
            </p>
            <button className="btn" type="button" onClick={toggle}>
              {fit ? "Undo" : "Fit to one page"}
            </button>
          </div>
        </div>
        <div className="right">
          <div className={`paper${fit ? "" : " spill"}`} aria-label="Live PDF preview">
            <div className="nm">Alex Rivera</div>
            <div className="ct">alex@rivera.dev &nbsp;|&nbsp; github.com/arivera &nbsp;|&nbsp; Berlin</div>
            <h4>Experience</h4>
            <div className="rw"><b>Senior Software Engineer</b><span>2022 – Present</span></div>
            <div className="rw"><i>Acme Cloud</i><i>Remote</i></div>
            <ul>
              <li className={highlight && fit ? "hl" : ""}>{p1}</li>
              <li className={highlight && fit ? "hl" : ""}>{p2}</li>
              <li>{B3}</li>
            </ul>
            <h4>Education</h4>
            <div className="rw"><b>B.Sc. Computer Science, TU Munich</b><span>2018</span></div>
            <div className="pb"><span>Page 2 starts here</span></div>
            <div className="p2">
              <h4>Skills</h4>
              <div><b>Languages:</b> Go, Python, TypeScript, SQL</div>
              <div><b>Tools:</b> Kubernetes, PostgreSQL, Terraform</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
