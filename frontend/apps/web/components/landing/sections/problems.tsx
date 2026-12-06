const PAIRS = [
  {
    was: "ChatGPT in one tab, Overleaf in another, and your resume going back and forth between them.",
    title: "One workspace for all of it.",
    now: "Edit, ask the AI, preview and download without leaving the page.",
  },
  {
    was: "ChatGPT gives you LaTeX that sometimes breaks, or a resume that runs onto a second page.",
    title: "AI that knows LaTeX and the one-page limit.",
    now: "It works on your actual document and keeps the page count in view.",
  },
  {
    was: "Most AI resume tools charge a lot before you've sent a single application.",
    title: "A free tier for everyone.",
    now: "Use the full editor for free with limited AI. Pay later only if you want more.",
  },
];

export function Problems() {
  return (
    <section className="dark" id="problems">
      <div className="wrap">
        <h2>The resume loop you&apos;re tired of, fixed.</h2>
        <div className="pairs">
          {PAIRS.map((p) => (
            <div className="pair" key={p.title}>
              <div className="was">
                <span className="tag">Today</span>
                <p>{p.was}</p>
              </div>
              <div className="now">
                <span className="tag">In Betterleaf</span>
                <h3>{p.title}</h3>
                <p>{p.now}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
