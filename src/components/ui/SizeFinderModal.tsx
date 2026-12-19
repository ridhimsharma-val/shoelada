import { Ruler, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SNEAKERS, type SizeOption } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

const CM_SIZE_CHART: SizeOption[] = [
  { cm: 22.0, eu: 36, us: 4, uk: 3.5 },
  { cm: 22.5, eu: 37, us: 4.5, uk: 4 },
  { cm: 23.0, eu: 37.5, us: 5, uk: 4.5 },
  { cm: 23.5, eu: 38, us: 5.5, uk: 5 },
  { cm: 24.0, eu: 38.5, us: 6, uk: 5.5 },
  { cm: 24.5, eu: 39, us: 6.5, uk: 6 },
  { cm: 25.0, eu: 40, us: 7, uk: 6.5 },
  { cm: 25.5, eu: 41, us: 8, uk: 7 },
  { cm: 26.0, eu: 42, us: 9, uk: 8 },
  { cm: 26.5, eu: 42.5, us: 9.5, uk: 8.5 },
  { cm: 27.0, eu: 43, us: 10, uk: 9 },
  { cm: 27.5, eu: 44, us: 11, uk: 10 },
  { cm: 28.0, eu: 44.5, us: 11.5, uk: 10.5 },
  { cm: 28.5, eu: 45, us: 12, uk: 11 },
  { cm: 29.0, eu: 46, us: 13, uk: 12 },
  { cm: 29.5, eu: 46.5, us: 13.5, uk: 12.5 },
  { cm: 30.0, eu: 47, us: 14, uk: 13 },
];

const PRESET_EU_LIST = [38, 39, 40, 41, 42, 43, 44, 45, 46];

function convertCmToSize(cm: number): SizeOption {
  const exact = CM_SIZE_CHART.find((item) => Math.abs(item.cm - cm) < 0.01);
  if (exact) return exact;
  return CM_SIZE_CHART.reduce((closest, item) =>
    Math.abs(item.cm - cm) < Math.abs(closest.cm - cm) ? item : closest
  );
}

export function SizeFinderModal() {
  const isSizeModalOpen = useStore((s) => s.isSizeModalOpen);
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedSize = useStore((s) => s.selectedSize);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const setSizeModalOpen = useStore((s) => s.setSizeModalOpen);

  const sneaker = SNEAKERS[activeIndex];
  const cmDisplay = Number.isInteger(selectedSize.cm)
    ? `${selectedSize.cm}`
    : `${selectedSize.cm}`;

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cmVal = parseFloat(e.target.value);
    setSelectedSize(convertCmToSize(cmVal));
  };

  return (
    <AnimatePresence>
      {isSizeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Find your size calibration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Frosted backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeModalOpen(false)}
            className="fixed inset-0 bg-black/20 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-[460px] rounded-2xl bg-white/95 backdrop-blur-xl p-6 shadow-2xl border border-black/[0.08]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  <Ruler className="w-3.5 h-3.5" />
                  Last Calibration · {sneaker.modelName}
                </span>
                <h2 className="font-display font-bold text-[20px] tracking-tight text-[#111111] mt-1">
                  Find Your Size
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSizeModalOpen(false)}
                aria-label="Close size finder"
                className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[12.5px] text-[#737373] mt-2 leading-relaxed">
              Slide to your heel-to-toe foot length in centimeters to convert live to US, UK, and EU sizing and sync the stage Sole Ruler.
            </p>

            {/* Live Foot-Length Slider (22 cm - 30 cm) */}
            <div className="mt-5 rounded-xl bg-[#f6f6f6] border border-black/[0.06] p-4">
              <div className="flex items-baseline justify-between mb-3">
                <label
                  htmlFor="foot-length-slider"
                  className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373]"
                >
                  Foot Length
                </label>
                <span
                  data-testid="slider-cm-readout"
                  className="font-mono text-[18px] font-semibold tabular-nums text-[#111111]"
                >
                  {cmDisplay} cm
                </span>
              </div>

              <input
                id="foot-length-slider"
                data-testid="foot-length-slider"
                type="range"
                min={22}
                max={30}
                step={0.5}
                value={selectedSize.cm}
                onChange={handleSliderChange}
                className="w-full h-1.5 bg-[#d4d4d4] rounded-full appearance-none cursor-pointer accent-[#111111]"
              />

              <div className="flex justify-between mt-1.5 font-mono text-[9.5px] text-[#737373] tabular-nums">
                <span>22 cm</span>
                <span>24 cm</span>
                <span>26 cm</span>
                <span>28 cm</span>
                <span>30 cm</span>
              </div>

              {/* Live US / UK / EU Readout */}
              <div className="mt-4 pt-3.5 border-t border-black/[0.07] grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white border border-black/[0.05] py-2">
                  <div className="font-mono text-[9.5px] uppercase text-[#737373]">
                    US
                  </div>
                  <div
                    data-testid="size-us-value"
                    className="font-mono text-[15px] font-semibold text-[#111111] tabular-nums mt-0.5"
                  >
                    {selectedSize.us}
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-black/[0.05] py-2">
                  <div className="font-mono text-[9.5px] uppercase text-[#737373]">
                    UK
                  </div>
                  <div
                    data-testid="size-uk-value"
                    className="font-mono text-[15px] font-semibold text-[#111111] tabular-nums mt-0.5"
                  >
                    {selectedSize.uk}
                  </div>
                </div>
                <div className="rounded-lg bg-white border border-black/[0.05] py-2">
                  <div className="font-mono text-[9.5px] uppercase text-[#737373]">
                    EU
                  </div>
                  <div
                    data-testid="size-eu-value"
                    className="font-mono text-[15px] font-semibold text-[#111111] tabular-nums mt-0.5"
                  >
                    {selectedSize.eu}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick EU presets */}
            <div className="mt-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373]">
                Quick Select
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_EU_LIST.map((eu) => {
                  const match =
                    CM_SIZE_CHART.find((s) => s.eu === eu) ?? selectedSize;
                  const active = selectedSize.eu === eu;
                  return (
                    <button
                      key={eu}
                      type="button"
                      onClick={() => setSelectedSize(match)}
                      className={`px-2.5 py-1 rounded-full font-mono text-[11px] border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#111111] border-black/[0.1] hover:border-black/35'
                      }`}
                    >
                      EU {eu}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="mt-5 w-full rounded-full bg-[#111111] hover:bg-[#252525] text-white py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
            >
              Apply US {selectedSize.us} · {cmDisplay} cm
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
