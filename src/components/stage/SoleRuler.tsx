import { useStore } from '../../store/useStore';

const TOTAL_CM = 25;
const TOTAL_MM = TOTAL_CM * 10;

export function SoleRuler() {
  const selectedSize = useStore((s) => s.selectedSize);
  const cmText = Number.isInteger(selectedSize.cm)
    ? `${selectedSize.cm}`
    : `${selectedSize.cm}`;
  const calibratedLabel = `US ${selectedSize.us} · ${cmText} cm`;

  const ticks = Array.from({ length: TOTAL_MM + 1 }, (_, mm) => {
    const isMajor5 = mm % 50 === 0;
    const isCm = mm % 10 === 0;
    const isHalfCm = !isCm && mm % 5 === 0;
    const xPct = (mm / TOTAL_MM) * 100;
    return { mm, isMajor5, isCm, isHalfCm, xPct };
  });

  return (
    <div
      aria-label={`Precision sole ruler from 0 to 25 centimeters, calibrated at ${calibratedLabel}`}
      className="relative z-20 w-full max-w-[680px] xl:max-w-[740px] mx-auto -mt-3 sm:-mt-5 xl:-mt-6 select-none pointer-events-none"
    >
      <div className="w-[87.14%] mx-auto relative pt-0.5">
        {/* Horizontal SVG ruler with 1cm/mm ticks in #d4d4d4 */}
        <svg
          viewBox="0 0 1000 24"
          preserveAspectRatio="none"
          className="w-full h-[20px] sm:h-[22px] overflow-visible block"
        >
          <line
            x1="0"
            y1="1"
            x2="1000"
            y2="1"
            stroke="#d4d4d4"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {ticks.map((t) => {
            const x = t.xPct * 10;
            const y2 = t.isMajor5 ? 16 : t.isCm ? 12 : t.isHalfCm ? 8 : 5;
            const stroke = t.isMajor5 ? '#a3a3a3' : '#d4d4d4';
            return (
              <line
                key={t.mm}
                x1={x}
                y1="1"
                x2={x}
                y2={y2}
                stroke={stroke}
                strokeWidth={t.isMajor5 ? 1.15 : 0.9}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>

        {/* Major numeric labels (0, 5, 10, 15, 20, 25) in #737373 */}
        <div className="relative h-4 mt-1">
          {[0, 5, 10, 15, 20, 25].map((cm) => {
            const leftPct = (cm / TOTAL_CM) * 100;
            return (
              <span
                key={cm}
                style={{ left: `${leftPct}%` }}
                className="absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] font-normal tabular-nums leading-none text-[#737373]"
              >
                {cm}
              </span>
            );
          })}
        </div>

        {/* Right-aligned US 9 · 26 cm readout */}
        <div className="mt-1.5 flex items-center justify-end">
          <span
            data-testid="ruler-size-label"
            className="font-mono text-[10.5px] sm:text-[11px] tracking-[0.04em] text-[#737373] tabular-nums"
          >
            {calibratedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
