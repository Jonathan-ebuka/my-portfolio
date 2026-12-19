"use client";

import { useState } from "react";
import { stack } from "@/components/data";
import { PlusIcon } from "@/components/Icons";

// The whole product, in the order it gets built.
const groups = [
  { label: "Product & design", items: stack.product },
  { label: "Front end", items: stack.frontEnd },
  { label: "Back end", items: stack.backend },
  { label: "AI", items: stack.ai },
  { label: "Shipping", items: stack.shipping },
];

// Plain grey rows; each slides open to a line of tools. The height animates on
// a grid row (0fr to 1fr), which every browser can do, iPhone Safari included.
export default function Stack() {
  const [open, setOpen] = useState(null);

  return (
    <section className="block toolkit" id="stack">
      <h2>Toolkit.</h2>

      <ul className="tiles">
        {groups.map((g, i) => {
          const on = open === i;
          return (
            <li key={g.label} className={on ? "is-open" : undefined}>
              <button
                type="button"
                className="tiles__head"
                aria-expanded={on}
                aria-controls={`tools-${i}`}
                onClick={() => setOpen(on ? null : i)}
              >
                <span className="tiles__label">{g.label}</span>
                <span className="tiles__plus">
                  <PlusIcon />
                </span>
              </button>
              <div className="tiles__panel" id={`tools-${i}`} role="region" aria-label={g.label} inert={!on}>
                <div>
                  <p className="tiles__list">{g.items.join(", ")}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
