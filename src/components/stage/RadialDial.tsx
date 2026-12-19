interface RadialDialProps {
  /** Continuous stage index from 0..3 (updates smoothly during drag & spring transitions) */
  visualIndex: number;
  activeLabel?: string;
}

const TOTAL_TICKS = 72;
const ARC_RADIUS = 640;
const CENTER_X = 400;
const CENTER_Y = 670;
const SPAN_DEG = 60;

export function RadialDial({ visualIndex }: RadialDialProps) {
  const dialOffsetDeg = (1.5 - visualIndex) * 7;

  const ticks = Array.from({ length: TOTAL_TICKS + 1 }, (_, i) => {
    const baseAngle = -SPAN_DEG / 2 + (i / TOTAL_TICKS) * SPAN_DEG;
    const angle = baseAngle + (dialOffsetDeg % (SPAN_DEG / TOTAL_TICKS)) * 4;
    const rad = ((angle - 90) * Math.PI) / 180;

    const isMajor = i % 9 === 0;
    const isMedium = !isMajor && i % 3 === 0;
    const tickLen = isMajor ? 13 : isMedium ? 8.5 : 5;

    const rOuter = ARC_RADIUS;
    const rInner = ARC_RADIUS - tickLen;

    const x1 = CENTER_X + rOuter * Math.cos(rad);
    const y1 = CENTER_Y + rOuter * Math.sin(rad);
    const x2 = CENTER_X + rInner * Math.cos(rad);
    const y2 = CENTER_Y + rInner * Math.sin(rad);

    const distFromCenter = Math.abs(angle) / (SPAN_DEG / 2);
    const fade = Math.max(0.12, 1 - Math.pow(distFromCenter, 1.8));

    return { i, x1, y1, x2, y2, isMajor, fade };
  });

  const apexOuterY = CENTER_Y - ARC_RADIUS - 3;
  const apexInnerY = CENTER_Y - ARC_RADIUS + 17;

  const startRad = ((-SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const endRad = ((SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const arcX1 = CENTER_X + ARC_RADIUS * Math.cos(startRad);
  const arcY1 = CENTER_Y + ARC_RADIUS * Math.sin(startRad);
  const arcX2 = CENTER_X + ARC_RADIUS * Math.cos(endRad);
  const arcY2 = CENTER_Y + ARC_RADIUS * Math.sin(endRad);

  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[720px] mx-auto px-4 pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 800 92"
        className="w-full h-auto overflow-visible block"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="radial-arc-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4d4d4" stopOpacity="0" />
            <stop offset="16%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#d4d4d4" stopOpacity="0.9" />
            <stop offset="84%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#d4d4d4" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle wide light-grey curved guide arc */}
        <path
          d={`M ${arcX1.toFixed(1)} ${arcY1.toFixed(1)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}`}
          fill="none"
          stroke="url(#radial-arc-stroke)"
          strokeWidth="1"
        />

        {/* Fine light-grey radial tick marks */}
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1.toFixed(2)}
            y1={t.y1.toFixed(2)}
            x2={t.x2.toFixed(2)}
            y2={t.y2.toFixed(2)}
            stroke={t.isMajor ? '#bdbdbd' : '#d4d4d4'}
            strokeWidth={t.isMajor ? 1.25 : 0.9}
            strokeOpacity={t.fade}
            strokeLinecap="round"
          />
        ))}

        {/* Single crisp red (#ef4444) center indicator tick at top apex */}
        <line
          x1={CENTER_X}
          y1={apexOuterY}
          x2={CENTER_X}
          y2={apexInnerY}
          stroke="#ef4444"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
