import { StudioMock } from "../studio-mock";
import { UploadButton } from "../upload";

export function Hero() {
  return (
    <div className="hero">
      <div className="wrap">
        <div className="hero-top">
          <h1>Stop copy-pasting between ChatGPT and Overleaf.</h1>
          <div>
            <p className="lede">
              Betterleaf is a LaTeX resume workspace with AI that understands LaTeX. Upload
              your resume and start editing in 5 seconds. Edit by hand or with AI, preview
              live, download a clean one-page PDF.
            </p>
            <UploadButton>Upload your resume, it&apos;s free</UploadButton>
            <small>No credit card. Free tier included.</small>
            <p className="who-for">
              Made for engineers and students who already write their resume in LaTeX.
            </p>
          </div>
        </div>
        <StudioMock />
      </div>
    </div>
  );
}
