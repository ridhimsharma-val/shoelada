interface RadialDialProps {
  /** Continuous stage index from 0..3 (updates smoothly during drag) */
  visualIndex: number;
  activeLabel: string;
}

const TOTAL_TICKS = 64;
const ARC_RADIUS = 620;
const CENTER_X = 400;
const CENTER_Y = 655; // places top of arc near y=35 inside 800x104 viewBox
const SPAN_DEG = 56; // -28deg to +28deg

export function RadialDial({ visualIndex, activeLabel }: RadialDialProps) {
  // Subtle kinetic dial shift coupled to drag/index (-10.5deg to +10.5deg)
  const dialOffsetDeg = (1.5 - visualIndex) * 7;

  const ticks = Array.from({ length: TOTAL_TICKS + 1 }, (_, i) => {
    const baseAngle = -SPAN_DEG / 2 + (i / TOTAL_TICKS) * SPAN_DEG;
    const angle = baseAngle + (dialOffsetDeg % (SPAN_DEG / TOTAL_TICKS) * 4);
    const rad = ((angle - 90) * Math.PI) / 180;

    const isMajor = i % 8 === 0;
    const isMedium = !isMajor && i % 4 === 0;
    const tickLen = isMajor ? 14 : isMedium ? 9 : 5.5;

    const rOuter = ARC_RADIUS;
    const rInner = ARC_RADIUS - tickLen;

    const x1 = CENTER_X + rOuter * Math.cos(rad);
    const y1 = CENTER_Y + rOuter * Math.sin(rad);
    const x2 = CENTER_X + rInner * Math.cos(rad);
    const y2 = CENTER_Y + rInner * Math.sin(rad);

    // Soft fade near the edges of the arc
    const distFromCenter = Math.abs(angle) / (SPAN_DEG / 2);
    const opacity = Math.max(0.08, 1 - Math.pow(distFromCenter, 1.8));

    return { i, x1, y1, x2, y2, isMajor, opacity };
  });

  // Fixed red center datum tick at 0deg (12 o'clock)
  const centerTopY = CENTER_Y - ARC_RADIUS - 3;
  const centerBotY = CENTER_Y - ARC_RADIUS + 18;

  // Arc baseline endpoints
  const startRad = ((-SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const endRad = ((SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const arcX1 = CENTER_X + ARC_RADIUS * Math.cos(startRad);
  const arcY1 = CENTER_Y + ARC_RADIUS * Math.sin(startRad);
  const arcX2 = CENTER_X + ARC_RADIUS * Math.cos(endRad);
  const arcY2 = CENTER_Y + ARC_RADIUS * Math.sin(endRad);

  const angleReadout = ((visualIndex - 1.5) * 15).toFixed(1);

  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[660px] mx-auto px-4 pointer-events-none select-none"
    >
      <div className="flex items-center justify-center mb-0.5">
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.18em] uppercase text-[#6B6A66]/85 tabular-nums">
          STUDIO ELEVATION · {activeLabel} · {Number(angleReadout) >= 0 ? `+${angleReadout}` : angleReadout}°
        </span>
      </div>

      <svg
        viewBox="0 0 800 94"
        className="w-full h-auto overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="dial-arc-fade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#111111" stopOpacity="0" />
            <stop offset="18%" stopColor="#111111" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#111111" stopOpacity="0.22" />
            <stop offset="82%" stopColor="#111111" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#111111" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Subtle outer guide arc */}
        <path
          d={`M ${arcX1.toFixed(1)} ${arcY1.toFixed(1)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}`}
          fill="none"
          stroke="url(#dial-arc-fade)"
          strokeWidth="1"
        />

        {/* Curved tick marks */}
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1.toFixed(2)}
            y1={t.y1.toFixed(2)}
            x2={t.x2.toFixed(2)}
            y2={t.y2.toFixed(2)}
            stroke="#111111"
            strokeWidth={t.isMajor ? 1.35 : 0.9}
            strokeOpacity={t.isMajor ? t.opacity * 0.55 : t.opacity * 0.28}
            strokeLinecap="round"
          />
        ))}

        {/* Crisp red center indicator tick */}
        <line
          x1={CENTER_X}
          y1={centerTopY}
          x2={CENTER_X}
          y2={centerBotY}
          stroke="#D92D20"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx={CENTER_X} cy={centerTopY - 4.5} r="2" fill="#D92D20" />
      </svg>
    </div>
  );
}
