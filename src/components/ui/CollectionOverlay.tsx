import gsap from 'gsap';
import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  formatINR,
  SNEAKERS,
  type SneakerCategory,
} from '../../data/sneakers';
import { useStore } from '../../store/useStore';

type FilterTab = 'ALL' | SneakerCategory;

const FILTER_TABS: FilterTab[] = ['ALL', 'RUNNERS', 'LOW-TOPS', 'CLASSICS'];

export function CollectionOverlay() {
  const isCollectionOpen = useStore((s) => s.isCollectionOpen);
  const toggleCollection = useStore((s) => s.toggleCollection);
  const openDetail = useStore((s) => s.openDetail);

  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCollectionOpen) return;
    if (overlayRef.current) {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, [isCollectionOpen]);

  if (!isCollectionOpen) return null;

  const filteredSneakers = SNEAKERS.map((sneaker, index) => ({
    sneaker,
    index,
  })).filter(({ sneaker }) =>
    activeFilter === 'ALL' ? true : sneaker.category === activeFilter
  );

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="शू Collection Archive"
      data-testid="collection-overlay"
      className="fixed inset-0 z-50 bg-[color-mix(in_srgb,var(--bg-canvas)_94%,transparent)] backdrop-blur-xl overflow-y-auto theme-transition"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
        {/* Top Overlay Header */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-black/[0.08]">
          <div>
            <span className="font-sans text-[12px] font-medium uppercase tracking-[0.12em] text-black/55 block">
              शू · Architectural Footwear Archive
            </span>
            <h2 className="font-display font-bold text-[24px] sm:text-[28px] tracking-[-0.025em] text-[#141414] mt-1 text-balance">
              Collection (<span className="tabular-nums">{filteredSneakers.length}</span>)
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleCollection}
            aria-label="Close collection overlay"
            data-testid="close-collection-btn"
            className="w-10 h-10 rounded-full bg-white/85 border border-black/[0.08] hover:border-[var(--accent)] flex items-center justify-center transition-all duration-150 cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="w-4 h-4 text-[#141414]" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter collection by category"
          className="flex flex-wrap items-center gap-2 mt-6"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = tab === activeFilter;
            const slug = tab.toLowerCase();
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`collection-filter-${slug}`}
                onClick={() => setActiveFilter(tab)}
                className={`rounded-full px-4 py-1.5 font-sans text-[12px] font-medium uppercase tracking-[0.06em] border theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)] shadow-xs'
                    : 'bg-white/75 text-black/65 border-black/[0.08] hover:text-[#141414] hover:border-[var(--accent)]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* 3-Column Architectural Grid */}
        <div
          data-testid="collection-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 mt-6 pb-8"
        >
          {filteredSneakers.map(({ sneaker, index }) => (
            <button
              key={sneaker.id}
              type="button"
              onClick={() => openDetail(index)}
              data-testid={`collection-card-${sneaker.id}`}
              className="group rounded-2xl bg-white/85 hover:bg-white border border-black/[0.08] hover:border-[var(--accent)] p-5 text-left transition-all duration-150 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.06)] hover:shadow-lg cursor-pointer active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-black/55">
                <span className="font-mono-tech tabular-nums">{sneaker.sku}</span>
                <span className="font-sans font-medium">{sneaker.category}</span>
              </div>

              <div className="my-4 aspect-[16/9] flex items-center justify-center rounded-xl bg-[var(--bg-surface)] theme-transition p-3">
                <img
                  src={sneaker.image}
                  alt={sneaker.name}
                  onError={(e) => {
                    e.currentTarget.src = sneaker.fallbackSvg;
                  }}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display font-bold text-[19px] tracking-[-0.02em] text-[#141414]">
                  {sneaker.name}
                </h3>
                <span className="font-display text-[15px] font-semibold tabular-nums text-[#141414]">
                  {formatINR(sneaker.price)}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-black/[0.08] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {sneaker.colorways.map((cw) => (
                    <span
                      key={cw.id}
                      title={cw.name}
                      className="w-2.5 h-2.5 rounded-full border border-black/20"
                      style={{ backgroundColor: cw.hex }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <span className="font-sans text-[11px] font-medium text-black/55 tabular-nums">
                  {sneaker.colorways.length} Colorways
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
