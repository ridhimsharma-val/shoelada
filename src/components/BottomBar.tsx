import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Sneaker } from '../data/sneakers';

interface BottomBarProps {
  sneaker: Sneaker;
  activeIndex: number;
  total: number;
  isGridView: boolean;
  onToggleGridView: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenSizeFinder: () => void;
  onOpenShop: () => void;
}

export function BottomBar({
  sneaker,
  activeIndex,
  total,
  isGridView,
  onToggleGridView,
  onPrev,
  onNext,
  onOpenSizeFinder,
  onOpenShop,
}: BottomBarProps) {
  return (
    <footer className="relative z-30 w-full px-5 sm:px-8 lg:px-12 pb-5 sm:pb-7 pt-2">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-start lg:items-end gap-4 lg:gap-8">
        {/* Left: Underlined model name + 2-line craftsmanship description */}
        <div className="order-2 lg:order-1 max-w-[360px]">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="font-mono text-[10px] tracking-[0.14em] text-[#6B6A66] tabular-nums">
              {sneaker.number}
            </span>
            <h2 className="text-[15px] sm:text-[16px] font-medium tracking-[-0.015em] text-[#111111] underline underline-offset-4 decoration-[#111111]/45">
              {sneaker.modelName}
            </h2>
          </div>
          <p className="text-[12.5px] sm:text-[13px] leading-[1.45] text-[#575652] line-clamp-2">
            {sneaker.description}
          </p>
        </div>

        {/* Center: Grid-view toggle icon (⊞) + compact pagination control (< 1 / 4 >) */}
        <div className="order-1 lg:order-2 flex items-center justify-between lg:justify-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleGridView}
              aria-label={isGridView ? 'Return to stage view' : 'Open grid overview'}
              aria-pressed={isGridView}
              data-testid="grid-toggle-btn"
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                isGridView
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white/80 border-black/[0.1] text-[#111111] hover:border-black/30 hover:bg-white'
              }`}
            >
              {/* Crisp 2x2 architectural grid icon (⊞) */}
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <rect x="1.25" y="1.25" width="4.75" height="4.75" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="8" y="1.25" width="4.75" height="4.75" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="1.25" y="8" width="4.75" height="4.75" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
                <rect x="8" y="8" width="4.75" height="4.75" rx="0.75" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>

            <div className="inline-flex items-center rounded-full bg-white/80 border border-black/[0.1] px-1 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <button
                type="button"
                onClick={onPrev}
                disabled={activeIndex === 0}
                aria-label="Previous silhouette"
                data-testid="prev-shoe-btn"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111] hover:bg-black/[0.05] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>

              <span
                data-testid="pagination-indicator"
                className="px-2.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#111111] tabular-nums select-none"
              >
                {activeIndex + 1} / {total}
              </span>

              <button
                type="button"
                onClick={onNext}
                disabled={activeIndex === total - 1}
                aria-label="Next silhouette"
                data-testid="next-shoe-btn"
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111] hover:bg-black/[0.05] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.8} />
              </button>
            </div>
          </div>

          {/* Mobile inline quick size trigger for compact ergonomics */}
          <button
            type="button"
            onClick={onOpenSizeFinder}
            className="sm:hidden text-[12px] font-medium text-[#111111] underline underline-offset-4 decoration-[#111111]/35 cursor-pointer"
          >
            Find your size
          </button>
        </div>

        {/* Right: Find your size button + solid black Shop the [Model] pill with inset white price badge */}
        <div className="order-3 flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onOpenSizeFinder}
            data-testid="find-size-btn"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/[0.12] bg-white/75 hover:bg-white hover:border-black/30 text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-[0.98]"
          >
            <span>Find your size</span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            data-testid="shop-model-btn"
            className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-3 rounded-full bg-[#111111] hover:bg-[#232323] text-white pl-5 pr-1.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] shadow-[0_8px_20px_rgba(17,17,17,0.14)] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Shop the {sneaker.modelName}</span>
            <span className="rounded-full bg-white text-[#111111] px-3 py-1 font-mono text-[11.5px] font-semibold tabular-nums leading-none">
              ${sneaker.price}
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
