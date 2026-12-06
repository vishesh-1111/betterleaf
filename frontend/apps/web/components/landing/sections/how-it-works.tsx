const STEPS = [
  {
    title: "Upload your resume",
    body: "Drop in your current resume as a PDF or Word file. Your workspace opens with it already loaded.",
  },
  {
    title: "Edit by hand or ask the AI",
    body: "Change the LaTeX directly, or describe the change in plain English. The preview updates as you go.",
  },
  {
    title: "Download and apply",
    body: "Take away a clean PDF, or the .tex file if you want to keep working elsewhere.",
  },
];

export function HowItWorks() {
  return (
    <section id="how">
      <div className="wrap">
        <h2 style={{ maxWidth: "16ch" }}>From upload to editing in about 5 seconds.</h2>
        <div className="steps">
          {STEPS.map((s, i) => (
            <div className="step" key={s.title}>
              <div className="n">{i + 1}</div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
