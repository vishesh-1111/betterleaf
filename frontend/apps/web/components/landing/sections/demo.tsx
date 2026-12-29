import { ResumeDemo } from "../resume-demo";
import { UploadButton } from "../upload";

export function Demo() {
  return (
    <section id="demo">
      <div className="wrap">
        <h2>See a resume change for the job</h2>
        <ResumeDemo />
        <div className="after-demo">
          <h3>Now try it with yours</h3>
          <UploadButton>Upload my resume</UploadButton>
        </div>
      </div>
    </section>
  );
}
