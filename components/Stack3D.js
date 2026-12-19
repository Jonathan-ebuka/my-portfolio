// Three glossy layers stacked in 2.5D (design, build, ship), which drift apart
// when you hover them.
const layers = [
  { y: 66, top: ["#9b84ff", "#6b4dff"], left: "#5235d6", right: "#3f25b8" },
  { y: 48, top: ["#ff8fb1", "#ff4f86"], left: "#e0336c", right: "#c22158" },
  { y: 30, top: ["#ffd27a", "#ffa23d"], left: "#f0861f", right: "#d86c10" },
];

export default function Stack3D() {
  return (
    <span className="stack3d" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          {layers.map((l, i) => (
            <linearGradient key={i} id={`stack3d-${i}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={l.top[0]} />
              <stop offset="1" stopColor={l.top[1]} />
            </linearGradient>
          ))}
        </defs>
        {layers.map(({ y, left, right }, i) => (
          <g key={i} className={`stack3d__layer stack3d__layer--${i}`}>
            <polygon points={`14,${y} 50,${y + 15} 50,${y + 22} 14,${y + 7}`} fill={left} />
            <polygon points={`50,${y + 15} 86,${y} 86,${y + 7} 50,${y + 22}`} fill={right} />
            <polygon points={`50,${y - 15} 86,${y} 50,${y + 15} 14,${y}`} fill={`url(#stack3d-${i})`} />
            {/* a glint along the far edges of the top face */}
            <polyline
              points={`17,${y - 1} 50,${y - 14} 83,${y - 1}`}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>
    </span>
  );
}
