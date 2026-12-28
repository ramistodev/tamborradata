/** Side view of the drum, with the sticks as separate pieces so they can beat it. */
export function Drum({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 96" aria-hidden="true" className={`overflow-visible ${className}`}>
      <path d="M18 38v34c0 10 19 18 42 18s42-8 42-18V38" fill="var(--drum, var(--accent))" />
      <path
        d="M18 46l14 38 14-32 14 38 14-38 14 32 14-38"
        fill="none"
        stroke="var(--drum-rope, var(--bg))"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <ellipse cx="60" cy="38" rx="44" ry="15" fill="var(--drum-rope, var(--bg))" />
      <ellipse
        cx="60"
        cy="38"
        rx="44"
        ry="15"
        fill="none"
        stroke="var(--drum, var(--accent))"
        strokeWidth="5"
      />
      <Stick x1={6} y1={2} x2={48} y2={30} />
      <Stick x1={114} y1={2} x2={72} y2={30} />
    </svg>
  );
}

interface StickProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function Stick({ x1, y1, x2, y2 }: StickProps) {
  return (
    <g data-stick style={{ transformOrigin: `${x1}px ${y1}px` }}>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="var(--text)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx={x2} cy={y2} r="5" fill="var(--text)" />
    </g>
  );
}
