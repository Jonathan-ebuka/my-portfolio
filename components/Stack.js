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

// Hairline rows that open to show the tools in each group.
export default function Stack() {
  return (
    <section className="block" id="stack">
      <h2>What I work with.</h2>
      <p className="sub">Everything I use to take a product from idea to launch.</p>

      <ul className="rows">
        {groups.map((g) => (
          <li key={g.label}>
            <details>
              <summary>
                <span>
                  <span className="ink">{g.label}</span>
                  <span className="muted"> · {g.note}</span>
                </span>
                <span className="rows__icon">
                  <PlusIcon />
                </span>
              </summary>
              <ul className="chips">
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
