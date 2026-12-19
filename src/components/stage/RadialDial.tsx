import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

const ARC_RADIUS = 1150;
const CENTER_X = 550;
const CENTER_Y = 1168;
const VISIBLE_SPAN_DEG = 56; // -28deg to +28deg spanning ~1080px across 1100px width
const DIAL_STEP_DEG = 28;

// Span wide enough (-56deg to +140deg) so rotating up to -84deg keeps the full arc populated
const MIN_TICK_DEG = -56;
const MAX_TICK_DEG = 140;
const TICK_INTERVAL_DEG = 2;

// 4 red milestone ticks spaced evenly every 28deg along the wheel
const MILESTONE_DEGREES = new Set([0, 28, 56, 84]);

export function RadialDial() {
  const activeIndex = useStore((s) => s.activeIndex);
  const dragDeltaX = useStore((s) => s.dragDeltaX);

  const dialGroupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!dialGroupRef.current) return;
    const baseRotation = -activeIndex * DIAL_STEP_DEG;
    const dragRotation = Math.max(-16, Math.min(16, dragDeltaX * 0.08));
    const isDragging = Math.abs(dragDeltaX) > 0.5;

    gsap.to(dialGroupRef.current, {
      rotation: baseRotation + dragRotation,
      svgOrigin: `${CENTER_X} ${CENTER_Y}`,
      duration: isDragging ? 0.08 : 0.65,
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
    isMilestone: boolean;
    isMajor: boolean;
  }[] = [];

  for (let deg = MIN_TICK_DEG; deg <= MAX_TICK_DEG; deg += TICK_INTERVAL_DEG) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const isMilestone = MILESTONE_DEGREES.has(deg);
    const isMajor = !isMilestone && deg % 14 === 0;
    const tickLen = isMilestone ? 20 : isMajor ? 12 : 6;

    const rOuter = ARC_RADIUS;
    const rInner = ARC_RADIUS - tickLen;

    ticks.push({
      deg,
      x1: CENTER_X + rOuter * Math.cos(rad),
      y1: CENTER_Y + rOuter * Math.sin(rad),
      x2: CENTER_X + rInner * Math.cos(rad),
      y2: CENTER_Y + rInner * Math.sin(rad),
      isMilestone,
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
      className="relative z-20 w-[90vw] max-w-[1100px] mx-auto pointer-events-none select-none"
    >
      <svg
        viewBox="0 0 1100 84"
        className="w-full h-auto overflow-visible block"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="radial-arc-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4d4d4" stopOpacity="0" />
            <stop offset="14%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#d4d4d4" stopOpacity="0.95" />
            <stop offset="86%" stopColor="#d4d4d4" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#d4d4d4" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="dial-window-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="black" stopOpacity="0" />
            <stop offset="8%" stopColor="white" stopOpacity="0" />
            <stop offset="22%" stopColor="white" stopOpacity="1" />
            <stop offset="78%" stopColor="white" stopOpacity="1" />
            <stop offset="92%" stopColor="white" stopOpacity="0" />
            <stop offset="100%" stopColor="black" stopOpacity="0" />
          </linearGradient>

          <mask id="dial-window-mask">
            <rect x="-120" y="-40" width="1340" height="320" fill="url(#dial-window-grad)" />
          </mask>
        </defs>

        {/* Full-width subtle light-grey curved guide arc */}
        <path
          d={`M ${arcX1.toFixed(1)} ${arcY1.toFixed(1)} A ${ARC_RADIUS} ${ARC_RADIUS} 0 0 1 ${arcX2.toFixed(1)} ${arcY2.toFixed(1)}`}
          fill="none"
          stroke="url(#radial-arc-stroke)"
          strokeWidth="1"
        />

        {/* Rotating radial ticks masked softly at the 90vw window edges */}
        <g mask="url(#dial-window-mask)">
          <g ref={dialGroupRef}>
            {ticks.map((t) => (
              <line
                key={t.deg}
                x1={t.x1.toFixed(2)}
                y1={t.y1.toFixed(2)}
                x2={t.x2.toFixed(2)}
                y2={t.y2.toFixed(2)}
                stroke={t.isMilestone ? '#ef4444' : t.isMajor ? '#bdbdbd' : '#d4d4d4'}
                strokeWidth={t.isMilestone ? 2.2 : t.isMajor ? 1.2 : 0.9}
                strokeLinecap="round"
              />
            ))}
          </g>
        </g>

        {/* Stationary center apex reference dot */}
        <circle cx={CENTER_X} cy={apexTopY - 6} r="2" fill="#ef4444" />
      </svg>
    </div>
  );
}
