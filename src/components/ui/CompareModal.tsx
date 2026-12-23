import gsap from 'gsap';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { formatINR, SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

export function CompareModal() {
  const isCompareOpen = useStore((s) => s.isCompareOpen);
  const compareIds = useStore((s) => s.compareIds);
  const closeCompare = useStore((s) => s.closeCompare);
  const setCompareSlot = useStore((s) => s.setCompareSlot);
  const openDetail = useStore((s) => s.openDetail);

  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCompareOpen) return;
    if (backdropRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power2.out', overwrite: 'auto' }
      );
    }
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.96, y: 10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }
  }, [isCompareOpen]);

  if (!isCompareOpen) return null;

  const slots: [0, 1] = [0, 1];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare शू Sneakers"
      data-testid="compare-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      {/* Frosted Backdrop */}
      <div
        ref={backdropRef}
        onClick={closeCompare}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm"
      />

      {/* Centered Architectural Modal (max-w-3xl) */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-black/[0.08] max-h-[90dvh] overflow-y-auto"
      >
        {/* Header */}
        <div className="px-5 sm:px-7 py-4 sm:py-5 border-b border-black/[0.08] flex items-center justify-between gap-4">
          <div>
            <span className="font-sans text-[11px] font-medium uppercase tracking-[0.12em] text-black/55 block">
              शू · Specification Comparison
            </span>
            <h2 className="font-display font-bold text-[19px] sm:text-[22px] tracking-[-0.025em] text-[#141414] mt-0.5 text-balance">
              Side-by-Side Matrix
            </h2>
          </div>

          <button
            type="button"
            onClick={closeCompare}
            aria-label="Close comparison modal"
            data-testid="close-compare-btn"
            className="w-9 h-9 rounded-full hover:bg-black/[0.05] active:scale-[0.985] flex items-center justify-center cursor-pointer transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="w-4 h-4 text-[#141414]" />
          </button>
        </div>

        {/* Two Side-by-Side Columns */}
        <div className="grid grid-cols-2 divide-x divide-black/[0.08]">
          {slots.map((slot) => {
            const sneakerIdx = compareIds[slot];
            const shoe = SNEAKERS[sneakerIdx] ?? SNEAKERS[0];

            return (
              <div
                key={slot}
                data-testid={`compare-col-${slot}`}
                className="p-4 sm:p-6 flex flex-col justify-between min-w-0"
              >
                <div>
                  {/* Model Dropdown Selector */}
                  <select
                    aria-label={`Select sneaker for column ${slot + 1}`}
                    data-testid={`compare-select-${slot}`}
                    value={sneakerIdx}
                    onChange={(e) =>
                      setCompareSlot(slot, Number(e.target.value))
                    }
                    className="w-full rounded-xl bg-[var(--bg-surface)] border border-black/[0.08] hover:border-[var(--accent)] px-2.5 sm:px-3.5 py-2 font-display font-semibold text-[12px] sm:text-[13.5px] text-[#141414] theme-transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer truncate"
                  >
                    {SNEAKERS.map((item, idx) => (
                      <option key={item.id} value={idx}>
                        {item.id} · {item.name}
                      </option>
                    ))}
                  </select>

                  {/* Side-Profile Silhouette */}
                  <div className="mt-4 rounded-xl bg-[var(--bg-surface)] theme-transition border border-black/[0.06] p-3 sm:p-4 aspect-[16/9] flex items-center justify-center relative">
                    <img
                      src={shoe.image}
                      alt={`${shoe.name} side profile`}
                      onError={(e) => {
                        e.currentTarget.src = shoe.fallbackSvg;
                      }}
                      className="w-full h-full object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.14)]"
                    />
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-2">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55 tabular-nums truncate">
                      {shoe.sku}
                    </span>
                    <span
                      data-testid={`compare-price-${slot}`}
                      className="font-display text-[15px] sm:text-[17px] font-semibold tabular-nums tracking-[-0.02em] text-[#141414] shrink-0"
                    >
                      {formatINR(shoe.price)}
                    </span>
                  </div>

                  {/* Comparison Rows */}
                  <dl className="mt-4 divide-y divide-black/[0.08] border-t border-black/[0.08] font-sans text-[12px]">
                    <div className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        Weight
                      </dt>
                      <dd className="font-medium text-[#141414] tabular-nums sm:text-right">
                        {shoe.specs.weight}
                      </dd>
                    </div>

                    <div className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        Heel Drop
                      </dt>
                      <dd className="font-medium text-[#141414] tabular-nums sm:text-right">
                        {shoe.specs.drop}
                      </dd>
                    </div>

                    <div className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5">
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        Sole Compound
                      </dt>
                      <dd className="font-medium text-[#141414] sm:text-right">
                        {shoe.specs.sole}
                      </dd>
                    </div>

                    <div className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                      <dt className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-black/55">
                        Colorways
                      </dt>
                      <dd className="flex items-center gap-1.5 sm:justify-end">
                        {shoe.colorways.map((cw) => (
                          <span
                            key={cw.id}
                            title={cw.name}
                            className="w-2.5 h-2.5 rounded-full border border-black/20"
                            style={{ backgroundColor: cw.hex }}
                            aria-hidden="true"
                          />
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Column CTA */}
                <button
                  type="button"
                  onClick={() => openDetail(sneakerIdx)}
                  data-testid={`compare-view-${slot}`}
                  className="mt-5 w-full rounded-full bg-[#141414] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] text-white py-2.5 sm:py-3 font-sans text-[12.5px] sm:text-[13px] font-semibold theme-transition transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  View Shoe
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
