"use client";

import { useState, type DragEvent } from "react";
import { useUpload } from "./upload";

/** Placeholder resume lines: [width %, kind]. */
const TOP: [number, string?][] = [[50, "name"], [100], [34, "head"], [92], [78]];
const BOTTOM: [number, string?][] = [[40, "head"], [88], [96], [64]];

const lines = (rows: [number, string?][]) =>
  rows.map(([w, kind], i) => <i key={i} className={kind} style={{ width: `${w}%` }} />);

/** A sheet of paper in the hero that takes a dropped PDF, or a click. */
export function DropSheet() {
  const { openPicker, uploadFile } = useUpload();
  const [over, setOver] = useState(false);

  const onDrag = (e: DragEvent) => {
    e.preventDefault();
    setOver(true);
  };

  return (
    <button
      type="button"
      className={over ? "drop over" : "drop"}
      onClick={openPicker}
      onDragEnter={onDrag}
      onDragOver={onDrag}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const file = e.dataTransfer.files[0];
        if (file) uploadFile(file);
      }}
    >
      {lines(TOP)}
      <span className="drop-label">
        {over ? "Let go to upload" : "Drop your resume here"}
        <small>PDF, or click to choose</small>
      </span>
      {lines(BOTTOM)}
    </button>
  );
}
