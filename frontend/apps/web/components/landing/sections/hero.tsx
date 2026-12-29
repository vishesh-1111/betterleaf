import { DropSheet } from "../drop-sheet";
import { UploadButton } from "../upload";

export function Hero() {
  return (
    <div className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1>Get to interviews faster.</h1>
          <p className="lede">
            Upload your resume and paste a job post. Get a tailored resume, built from your
            real experience and ready to send.
          </p>
          <UploadButton>Upload my resume</UploadButton>
          <small>Free to start. No signup.</small>
        </div>
        <div className="drop-wrap">
          <p className="drop-note">
            <svg viewBox="0 0 64 56" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M60 12C36 8 17 22 13 48" />
              <path d="M7 38l6 11 9-8" />
            </svg>
            <span>Your future job is one click away!</span>
          </p>
          <DropSheet />
        </div>
      </div>
    </div>
  );
}
