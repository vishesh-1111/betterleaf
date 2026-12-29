const TODAY = ["Copy the job post", "Prompt ChatGPT", "Paste into Overleaf", "Fix the layout", "Export"];
const HERE = ["Upload", "Paste the job post", "Download"];

const Flow = ({ label, steps, note }: { label: string; steps: string[]; note: string }) => (
  <div className="flow">
    <h3>{label}</h3>
    <ol>
      {steps.map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ol>
    <p>{note}</p>
  </div>
);

export function Why() {
  return (
    <section className="dark" id="why">
      <div className="wrap">
        <h2>Applying shouldn&apos;t take four tools</h2>
        <div className="flows">
          <Flow label="Today" steps={TODAY} note="Then do it all again for the next job." />
          <Flow label="With Betterleaf" steps={HERE} note="For the next job, just paste its post." />
        </div>
      </div>
    </section>
  );
}
