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
      aria-label="SHOELADA Collection Archive"
      data-testid="collection-overlay"
      className="fixed inset-0 z-50 bg-[#f2f2f2]/95 backdrop-blur-xl overflow-y-auto"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
        {/* Top Overlay Header */}
        <div className="flex items-center justify-between gap-4 pb-6 border-b border-black/[0.08]">
          <div>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#737373] block">
              Architectural Footwear Archive
            </span>
            <h2 className="font-display font-bold text-[24px] sm:text-[28px] tracking-tight text-[#111111] mt-1">
              Collection ({filteredSneakers.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleCollection}
            aria-label="Close collection overlay"
            data-testid="close-collection-btn"
            className="w-10 h-10 rounded-full bg-white/85 border border-black/[0.08] hover:border-black/30 flex items-center justify-center transition-all cursor-pointer active:scale-95"
          >
            <X className="w-4 h-4 text-[#111111]" />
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
                className={`rounded-full px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#111111] text-white border-[#111111] shadow-xs'
                    : 'bg-white/75 text-[#555555] border-black/[0.08] hover:text-[#111111] hover:border-black/25'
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
              className="group rounded-2xl bg-white/90 hover:bg-white border border-black/[0.07] hover:border-black/25 p-5 text-left transition-all shadow-xs hover:shadow-lg cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
                <span>{sneaker.sku}</span>
                <span>{sneaker.category}</span>
              </div>

              <div className="my-4 aspect-[16/9] flex items-center justify-center rounded-xl bg-[#f2f2f2]/85 p-3">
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
                <h3 className="font-display font-bold text-[19px] tracking-tight text-[#111111]">
                  {sneaker.name}
                </h3>
                <span className="font-mono text-[15px] font-semibold tabular-nums text-[#111111]">
                  {formatINR(sneaker.price)}
                </span>
              </div>

              <div className="mt-3 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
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
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#737373]">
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
