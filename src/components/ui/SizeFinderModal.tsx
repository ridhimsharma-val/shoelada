import { Ruler, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SNEAKERS } from '../../data/sneakers';
import { resolveEuForSneaker, useStore } from '../../store/useStore';

export function SizeFinderModal() {
  const isSizeModalOpen = useStore((s) => s.isSizeModalOpen);
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedSize = useStore((s) => s.selectedSize);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const setSizeModalOpen = useStore((s) => s.setSizeModalOpen);

  const sneaker = SNEAKERS[activeIndex];
  const resolvedEu = resolveEuForSneaker(sneaker, selectedSize.eu);
  const activeSize =
    sneaker.sizes.find((s) => s.eu === resolvedEu) ?? sneaker.sizes[0];

  return (
    <AnimatePresence>
      {isSizeModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Find your size calibration"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSizeModalOpen(false)}
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-[460px] rounded-2xl bg-white p-6 shadow-2xl border border-black/[0.08]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6A66]">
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

            <p className="text-[12.5px] text-[#6B6A66] mt-2 leading-relaxed">
              Shoelada lasts run true to Italian anatomical millimeter specs. Select your foot length to calibrate the stage sole ruler and quick-add size.
            </p>

            <div className="mt-4 rounded-xl bg-[#F6F5F2] border border-black/[0.06] px-4 py-3 flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#6B6A66]">
                  Calibrated Readout
                </span>
                <div className="font-mono text-[15px] font-medium text-[#111111] mt-0.5">
                  US {activeSize.us} · {activeSize.cm} cm
                </div>
              </div>
              <div className="text-right font-mono text-[11px] text-[#6B6A66]">
                <div>EU {activeSize.eu}</div>
                <div>UK {activeSize.uk}</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-2">
              {sneaker.sizes.map((size) => {
                const isSelected = size.eu === activeSize.eu;
                return (
                  <button
                    key={size.eu}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-[#111111] border-black/[0.1] hover:border-black/35'
                    }`}
                  >
                    <div className="font-mono text-[12px] font-semibold">
                      EU {size.eu}
                    </div>
                    <div
                      className={`font-mono text-[10px] mt-0.5 ${
                        isSelected ? 'text-white/75' : 'text-[#6B6A66]'
                      }`}
                    >
                      US {size.us} · {size.cm}cm
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="mt-5 w-full rounded-full bg-[#111111] hover:bg-[#252525] text-white py-2.5 text-[13px] font-medium transition-colors cursor-pointer"
            >
              Apply Calibration
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
