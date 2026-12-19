// A soft red 3D cross, glowing warm where its arms meet.
export default function Jack() {
  return (
    <span className="jack" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="jack-arm" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ff7a6b" />
            <stop offset="0.55" stopColor="#ef4a45" />
            <stop offset="1" stopColor="#d9363c" />
          </linearGradient>
          <radialGradient id="jack-core" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffd25e" />
            <stop offset="0.45" stopColor="#ffa24a" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ff7a4a" stopOpacity="0" />
          </radialGradient>
          <filter id="jack-soft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
          <filter id="jack-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <clipPath id="jack-clip">
            <rect x="34" y="5" width="32" height="90" rx="16" />
            <rect x="5" y="34" width="90" height="32" rx="16" />
          </clipPath>
        </defs>
        <g transform="rotate(-22 50 50)">
          <g clipPath="url(#jack-clip)">
            <rect width="100" height="100" fill="url(#jack-arm)" />
            {/* rounded shading along each arm */}
            <g filter="url(#jack-soft)" opacity="0.55">
              <rect x="56" y="4" width="10" height="92" rx="5" fill="#b51f33" />
              <rect x="4" y="56" width="92" height="10" rx="5" fill="#b51f33" />
            </g>
            <g filter="url(#jack-soft)" opacity="0.6">
              <rect x="40" y="9" width="7" height="30" rx="3.5" fill="#ffb3a3" />
              <rect x="9" y="40" width="28" height="7" rx="3.5" fill="#ffb3a3" />
              <rect x="63" y="40" width="28" height="6" rx="3" fill="#ffb3a3" />
            </g>
            <circle cx="50" cy="50" r="26" fill="url(#jack-core)" filter="url(#jack-glow)" />
          </g>
        </g>
      </svg>
    </span>
  );
}
