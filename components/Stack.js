import { stack } from "@/components/data";
import { PlusIcon } from "@/components/Icons";

// small line icons for each group, 16px in the current colour
const line = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};
const icons = {
  design: (
    <svg {...line}>
      <path d="M12 19l7-7 3 3-7 7-3-3z" />
      <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
      <path d="M2 2l7.6 7.6" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  ),
  front: (
    <svg {...line}>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
      <path d="M9.5 13l-2 2 2 2M14.5 13l2 2-2 2" />
    </svg>
  ),
  back: (
    <svg {...line}>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V5.5" />
      <path d="M4.5 12v6.5c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V12" />
    </svg>
  ),
  ai: (
    <svg {...line}>
      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3z" />
      <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
    </svg>
  ),
  ship: (
    <svg {...line}>
      <path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.9A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z" />
      <path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
    </svg>
  ),
};

// The whole product, in the order it gets built.
const groups = [
  { label: "Product & design", note: "From idea to interface", icon: icons.design, items: stack.product },
  { label: "Front end", note: "Websites and apps", icon: icons.front, items: stack.frontEnd },
  { label: "Back end", note: "Data, auth and APIs", icon: icons.back, items: stack.backend },
  { label: "AI", note: "Tools, agents and automation", icon: icons.ai, items: stack.ai },
  { label: "Shipping", note: "Launch, speed and search", icon: icons.ship, items: stack.shipping },
];

// A black panel of dark tiles; each opens to show the tools in that group.
export default function Stack() {
  return (
    <section className="block" id="stack">
      <h2>What I work with.</h2>
      <p className="sub">Everything I use to take a product from idea to launch.</p>

      <ul className="tiles">
        {groups.map((g) => (
          <li key={g.label}>
            <details>
              <summary>
                <span className="tiles__icon">{g.icon}</span>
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
