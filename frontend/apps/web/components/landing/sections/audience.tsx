import { Check } from "./icons";

const ITEMS = [
  "You're applying to several jobs a week",
  "You send the same resume everywhere because tailoring takes too long",
  "You're tired of fixing LaTeX or Word layouts",
  "You want AI's help without made-up experience",
];

export function Audience() {
  return (
    <section id="who">
      <div className="wrap split">
        <h2>Made for you if…</h2>
        <ul className="checks">
          {ITEMS.map((item) => (
            <li key={item}>
              <Check />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
