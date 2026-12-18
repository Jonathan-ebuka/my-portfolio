import { stack } from "@/components/data";
import { PlusIcon } from "@/components/Icons";

const groups = [
  { label: "Front end", note: "Interfaces and websites", items: stack.frontEnd },
  { label: "Back end", note: "Data, auth and APIs", items: stack.backend },
  { label: "AI", note: "Tools, agents and automation", items: stack.ai },
];

// Hairline rows that open to show the tools in each group.
export default function Stack() {
  return (
    <section className="block" id="stack">
      <h2>What I work with.</h2>
      <p className="sub">The tools I reach for, from first sketch to launch.</p>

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
