import { UploadButton } from "../upload";

/** Decorative resume sheet; widths are placeholder lines, in percent. */
const Sheet = ({ side }: { side: "left" | "right" }) => (
  <div className={`peek ${side}`} aria-hidden="true">
    {[55, 90, 38, 96, 82, 70, 34, 92, 64, 88].map((w, i) => (
      <i key={i} style={{ width: `${w}%` }} />
    ))}
  </div>
);

export function FinalCta() {
  return (
    <div className="final">
      <div className="wrap">
        <div className="final-box">
          <Sheet side="left" />
          <Sheet side="right" />
          <h2>Get rid of the job-hunting frustration.</h2>
          <UploadButton>Try for free</UploadButton>
        </div>
      </div>
    </div>
  );
}
