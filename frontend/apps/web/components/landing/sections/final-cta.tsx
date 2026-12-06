import { UploadButton } from "../upload";

export function FinalCta() {
  return (
    <div className="final">
      <div className="wrap">
        <div className="final-box">
          <div>
            <h2>Your resume, ready to edit in 5 seconds.</h2>
            <p>No credit card. Free tier included.</p>
          </div>
          <UploadButton>Upload your resume, it&apos;s free</UploadButton>
        </div>
      </div>
    </div>
  );
}
