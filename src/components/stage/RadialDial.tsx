import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

const ARC_RADIUS = 640;
const CENTER_X = 400;
const CENTER_Y = 670;
const VISIBLE_SPAN_DEG = 60;
const DIAL_STEP_DEG = 22;

// Generate ticks wide enough (-56deg to +122deg) so rotating up to -66deg keeps the arc filled cleanly
const MIN_TICK_DEG = -56;
const MAX_TICK_DEG = 122;
const TICK_INTERVAL_DEG = 2;

const ACCENT_DEGREES = new Set([0, 22, 44, 66]);

export function RadialDial() {
  const activeIndex = useStore((s) => s.activeIndex);
  const dragDeltaX = useStore((s) => s.dragDeltaX);

  const dialGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!dialGroupRef.current) return;
    const baseRotation = -activeIndex * DIAL_STEP_DEG;
    const dragRotation = Math.max(-14, Math.min(14, dragDeltaX * 0.08));
    const isDragging = Math.abs(dragDeltaX) > 0.5;

    gsap.to(dialGroupRef.current, {
      rotation: baseRotation + dragRotation,
      svgOrigin: `${CENTER_X} ${CENTER_Y}`,
      duration: isDragging ? 0.08 : 0.7,
      ease: isDragging ? 'power2.out' : 'power3.out',
      overwrite: 'auto',
    });
  }, [activeIndex, dragDeltaX]);

  const ticks: {
    deg: number;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    isRedAccent: boolean;
    isMajor: boolean;
  }[] = [];

  for (let deg = MIN_TICK_DEG; deg <= MAX_TICK_DEG; deg += TICK_INTERVAL_DEG) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isRedAccent = ACCENT_DEGREES.has(deg);
    const isMajor = !isRedAccent && deg % 10 === 0;
    const tickLen = isRedAccent ? 18 : isMajor ? 12 : 6;

    const rOuter = ARC_RADIUS;
    const rInner = ARC_RADIUS - tickLen;

    ticks.push({
      deg,
      x1: CENTER_X + rOuter * Math.cos(rad),
      y1: CENTER_Y + rOuter * Math.sin(rad),
      x2: CENTER_X + rInner * Math.cos(rad),
      y2: CENTER_Y + rInner * Math.sin(rad),
      isRedAccent,
      isMajor,
    });
  }

  const startRad = ((-VISIBLE_SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const endRad = ((VISIBLE_SPAN_DEG / 2 - 90) * Math.PI) / 180;
  const arcX1 = CENTER_X + ARC_RADIUS * Math.cos(startRad);
  const arcY1 = CENTER_Y + ARC_RADIUS * Math.sin(startRad);
  const arcX2 = CENTER_X + ARC_RADIUS * Math.cos(endRad);
  const arcY2 = CENTER_Y + ARC_RADIUS * Math.sin(endRad);

  const apexTopY = CENTER_Y - ARC_RADIUS;

  return (
    <div
      aria-hidden="true"
      className="relative z-20 w-full max-w-[720px] mx-auto px-4 pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 800 84"
        className="w-full h-auto overflow-visible block"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="radial-arc-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4d4d4" stopOpacity="0" />
            <stop offset="16%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#d4d4d4" stopOpacity="0.95" />
            <stop offset="84%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#d4d4d4" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="dial-window-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="black" stopOpacity="0" />
            <stop offset="14%" stopColor="white" stopOpacity="0" />
            <stop offset="28%" stopColor="white" stopOpacity="1" />
            <stop offset="72%" stopColor="white" stopOpacity="1" />
            <stop offset="86%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </linearGradient>

          <mask id="dial-window-mask">
            <rect x="0" y="-60" width="800" height="220" fill="url(#dial-window-grad)" />
          </mask>
        </defs>

        {/* Subtle wide light-grey curved guide arc */}
        <path
          d={`M ${arcX1.toFixed(1)} ${arcY1.toFixed(1)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}`}
          fill="none"
          stroke="url(#radial-arc-stroke)"
          strokeWidth="1"
        />

        {/* Rotating radial ticks masked softly at the window edges */}
        <g mask="url(#dial-window-mask)">
          <g ref={dialGroupRef}>
            {ticks.map((t) => (
              <line
                key={t.deg}
                x1={t.x1.toFixed(2)}
                y1={t.y1.toFixed(2)}
                x2={t.x2.toFixed(2)}
                y2={t.y2.toFixed(2)}
                stroke={t.isRedAccent ? '#ef4444' : t.isMajor ? '#bdbdbd' : '#d4d4d4'}
                strokeWidth={t.isRedAccent ? 2.1 : t.isMajor ? 1.2 : 0.9}
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>

        {/* Crisp stationary apex datum dot above center */}
        <circle cx={CENTER_X} cy={apexTopY - 6} r="1.8" fill="#ef4444" />
      </svg>
    </div>
  );
}
