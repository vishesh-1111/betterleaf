export const FAQ_ITEMS = [
  {
    q: "Do I need to know LaTeX?",
    a: "It helps, because you can edit the source directly. If you'd rather not, describe the change to the AI in plain English and it edits the LaTeX for you.",
  },
  {
    q: "What can I upload?",
    a: "A PDF or Word version of your current resume. It loads straight into the editor.",
  },
  {
    q: "What does the free tier include?",
    a: "The full editor, live preview, PDF download and a limited amount of AI usage. No card required.",
  },
  {
    q: "Can I take my resume with me?",
    a: "Yes. Download a PDF or the .tex file whenever you like.",
  },
  {
    q: "What happens to my resume?",
    a: "It's yours. You can download or delete it at any time.",
  },
];

export function Faq() {
  return (
    <section id="faq">
      <div className="wrap split">
        <div className="head">
          <h2>Questions engineers ask first.</h2>
        </div>
        <div className="faq">
          {FAQ_ITEMS.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
