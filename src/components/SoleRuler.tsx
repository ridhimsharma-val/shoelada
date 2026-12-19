interface SoleRulerProps {
  calibratedLabel?: string;
}

const TOTAL_CM = 25;
const TOTAL_MM = TOTAL_CM * 10; // 250 mm ticks

export function SoleRuler({ calibratedLabel = 'US 9 · 26 cm' }: SoleRulerProps) {
  const ticks = Array.from({ length: TOTAL_MM + 1 }, (_, mm) => {
    const isCm = mm % 10 === 0;
    const isHalfCm = !isCm && mm % 5 === 0;
    const cmVal = mm / 10;
    const xPct = (mm / TOTAL_MM) * 100;

    return { mm, isCm, isHalfCm, cmVal, xPct };
  });

  return (
    <div
      aria-label={`Precision sole ruler from 0 to 25 centimeters, calibrated at ${calibratedLabel}`}
      className="w-full select-none pointer-events-none"
    >
      {/* Matches the 87.14% width of the normalized sneaker silhouette inside the 1400px canvas */}
      <div className="w-[87.14%] mx-auto relative pt-0.5">
        {/* SVG ruler for razor-sharp hairline millimeter ticks */}
        <svg
          viewBox="0 0 1000 32"
          preserveAspectRatio="none"
          className="w-full h-[22px] sm:h-[26px] overflow-visible block"
        >
          {/* Top datum line */}
          <line
            x1="0"
            y1="1"
            x2="1000"
            y2="1"
            stroke="#111111"
            strokeOpacity="0.28"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {/* 0 to 25 cm millimeter ticks */}
          {ticks.map((t) => {
            const x = t.xPct * 10;
            const y2 = t.isCm ? 15 : t.isHalfCm ? 10 : 5.5;
            const opacity = t.isCm ? 0.65 : t.isHalfCm ? 0.36 : 0.18;
            return (
              <line
                key={t.mm}
                x1={x}
                y1="1"
                x2={x}
                y2={y2}
                stroke="#111111"
                strokeOpacity={opacity}
                strokeWidth={t.isCm ? 1.15 : 0.8}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        {/* CM labels row */}
        <div className="relative h-4 mt-0.5">
          {Array.from({ length: TOTAL_CM + 1 }, (_, cm) => {
            const isMajorLabel = cm % 5 === 0;
            const leftPct = (cm / TOTAL_CM) * 100;
            return (
              <span
                key={cm}
                style={{ left: `${leftPct}%` }}
                className={`absolute -translate-x-1/2 whitespace-nowrap font-mono tabular-nums leading-none ${
                  isMajorLabel
                    ? 'text-[9.5px] sm:text-[10px] font-medium text-[#111111]/75'
                    : 'hidden lg:inline text-[8.5px] text-[#111111]/30'
                }`}
              >
                {cm === 25 ? '25 cm' : cm}
              </span>
            );
          })}
        </div>

        {/* Calibration readout: US 9 · 26 cm */}
        <div className="mt-1.5 sm:mt-2 flex items-center justify-between text-[10px] font-mono tracking-[0.06em] text-[#6B6A66]">
          <span className="uppercase tracking-[0.12em] text-[9px] text-[#6B6A66]/80">
            OUTSOLE DATUM · 1:1 LAST
          </span>
          <span
            data-testid="ruler-size-label"
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/85 border border-black/[0.08] text-[#111111] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#D92D20]" />
            {calibratedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
