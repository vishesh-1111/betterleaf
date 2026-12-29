"use client";

import { useState } from "react";
import { JOBS, LINES, ORIGINAL, type LineId, type Section } from "./demo-data";

export function ResumeDemo() {
  const [job, setJob] = useState(JOBS[0]);
  const [proof, setProof] = useState<string | null>(null);

  const proofLine = job.requirements.find((r) => r.text === proof)?.line;
  const met = job.requirements.filter((r) => r.line).length;

  const bullets = (section: Section) => (
    <ul>
      {job.resume[section].map((id: LineId, i) => {
        const movedUp = i < ORIGINAL[section].indexOf(id);
        const cls = [movedUp && "hl", id === proofLine && "proof"].filter(Boolean).join(" ");
        return (
          <li key={id} className={cls}>
            {LINES[id]}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="studio">
      <div className="s-bar" role="group" aria-label="Choose a sample job">
        {JOBS.map((j) => (
          <button
            key={j.id}
            type="button"
            className="job"
            aria-pressed={j.id === job.id}
            onClick={() => {
              setJob(j);
              setProof(null);
            }}
          >
            {j.title}
          </button>
        ))}
      </div>
      <div className="s-body">
        <div className="reqs">
          <h3>What the job asks for</h3>
          <p>
            {met} of {job.requirements.length} covered. Select one to see the line that proves it.
          </p>
          <ul>
            {job.requirements.map((r) => (
              <li key={r.text}>
                {r.line ? (
                  <button
                    type="button"
                    className="req"
                    aria-pressed={proof === r.text}
                    onClick={() => setProof(proof === r.text ? null : r.text)}
                  >
                    {r.text}
                    <span className="pill ok">Matched</span>
                  </button>
                ) : (
                  <div className="req">
                    {r.text}
                    <span className="pill missing">Missing</span>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <p>Anything missing stays missing. Nothing gets made up.</p>
        </div>
        <div className="right">
          <div className="paper" aria-label={`Sample resume tailored for ${job.title}`}>
            <div className="nm">Alex Rivera</div>
            <div className="ct">alex@rivera.dev &nbsp;|&nbsp; github.com/arivera &nbsp;|&nbsp; Berlin</div>
            <h4>Experience</h4>
            <div className="rw"><b>Software Engineer</b><span>2022 – Present</span></div>
            <div className="rw"><i>Acme Cloud</i><i>Remote</i></div>
            {bullets("acme")}
            <div className="rw"><b>Junior Developer</b><span>2020 – 2022</span></div>
            <div className="rw"><i>Brightside Studio</i><i>Berlin</i></div>
            {bullets("brightside")}
            <h4>Projects</h4>
            {bullets("projects")}
            <h4>Skills</h4>
            <div>{job.skills}</div>
            <p className="key"><span className="hl">Highlighted</span> lines moved up for this job.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
