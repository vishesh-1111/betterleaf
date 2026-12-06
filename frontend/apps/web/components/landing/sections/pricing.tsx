import { UploadButton } from "../upload";
import { Check } from "./icons";

export function Pricing() {
  return (
    <section id="pricing" style={{ background: "var(--paper)", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
      <div className="wrap">
        <h2 style={{ maxWidth: "18ch" }}>Free to start. Paid options later.</h2>
        <div className="plans">
          <div className="plan">
            <h3>Free</h3>
            <div className="price">$0</div>
            <p className="sub">For everyone, no card needed.</p>
            <ul>
              <li><Check />Full editor with live preview</li>
              <li><Check />Limited AI usage</li>
              <li><Check />PDF download</li>
            </ul>
            <UploadButton>Upload your resume, it&apos;s free</UploadButton>
          </div>
          <div className="plan soon">
            <h3>Paid</h3>
            <div className="price tba">Details coming soon</div>
            <p className="sub">For when you want more.</p>
            <ul>
              <li><Check stroke="#8fa398" />More AI usage</li>
              <li><Check stroke="#8fa398" />Extras we&apos;re still shaping</li>
            </ul>
            <p className="sub">The free tier stays free. We&apos;ll share paid plans before anything is charged.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
