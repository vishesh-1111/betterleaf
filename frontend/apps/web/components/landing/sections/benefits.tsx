const BENEFITS = [
  { title: "Tailored to the job", body: "Your most relevant work comes first." },
  { title: "Backed by your experience", body: "See which experience backs each job requirement." },
  { title: "Formatting handled", body: "No fonts, templates or LaTeX to fix." },
];

export function Benefits() {
  return (
    <section id="benefits">
      <div className="wrap">
        <h2>What you get</h2>
        <div className="steps">
          {BENEFITS.map((b) => (
            <div className="step" key={b.title}>
              <h3>{b.title}</h3>
              <p>{b.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
