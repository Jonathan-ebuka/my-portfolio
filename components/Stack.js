import { stack } from "@/components/data";
import { PlusIcon } from "@/components/Icons";

// The whole product, in the order it gets built.
const groups = [
  { label: "Product & design", note: "From idea to interface", items: stack.product },
  { label: "Front end", note: "Websites and apps", items: stack.frontEnd },
  { label: "Back end", note: "Data, auth and APIs", items: stack.backend },
  { label: "AI", note: "Tools, agents and automation", items: stack.ai },
  { label: "Shipping", note: "Launch, speed and search", items: stack.shipping },
];

// Numbered tiles on a soft grey panel; each opens to show the tools in that group.
export default function Stack() {
  return (
    <section className="block" id="stack">
      <h2>My toolkit.</h2>

      <ul className="tiles">
        {groups.map((g, n) => (
          <li key={g.label}>
            <details>
              <summary>
                <span className="tiles__num">{n + 1}</span>
                <span className="tiles__label">{g.label}</span>
                <span className="tiles__plus">
                  <PlusIcon />
                </span>
              </summary>
              <p className="tiles__note">{g.note}</p>
              <ul className="tiles__chips">
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
