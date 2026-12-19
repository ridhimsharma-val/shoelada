import { Check, ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { SNEAKERS } from '../../data/sneakers';
import { resolveEuForSneaker, useStore } from '../../store/useStore';

export function BottomBar() {
  const activeIndex = useStore((s) => s.activeIndex);
  const viewMode = useStore((s) => s.viewMode);
  const selectedSize = useStore((s) => s.selectedSize);
  const wishlist = useStore((s) => s.wishlist);
  const isShopOpen = useStore((s) => s.isShopOpen);

  const prevSneaker = useStore((s) => s.prevSneaker);
  const nextSneaker = useStore((s) => s.nextSneaker);
  const toggleViewMode = useStore((s) => s.toggleViewMode);
  const setSizeModalOpen = useStore((s) => s.setSizeModalOpen);
  const setShopOpen = useStore((s) => s.setShopOpen);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);

  const [addedSheet, setAddedSheet] = useState(false);

  const sneaker = SNEAKERS[activeIndex];
  const isGridView = viewMode === 'grid';
  const resolvedEu = resolveEuForSneaker(sneaker, selectedSize.eu);
  const activeSize =
    sneaker.sizes.find((s) => s.eu === resolvedEu) ?? sneaker.sizes[0];
  const isWishlisted = wishlist.includes(sneaker.id);

  const handleSheetAdd = () => {
    addToBag(sneaker, activeSize.eu);
    setAddedSheet(true);
    window.setTimeout(() => setAddedSheet(false), 1200);
  };

  return (
    <>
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
                onClick={toggleViewMode}
                aria-label={isGridView ? 'Return to stage view' : 'Open grid overview'}
                aria-pressed={isGridView}
                data-testid="grid-toggle-btn"
                className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                  isGridView
                    ? 'bg-[#111111] border-[#111111] text-white'
                    : 'bg-white/80 border-black/[0.1] text-[#111111] hover:border-black/30 hover:bg-white'
                }`}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="1.25"
                    y="1.25"
                    width="4.75"
                    height="4.75"
                    rx="0.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="8"
                    y="1.25"
                    width="4.75"
                    height="4.75"
                    rx="0.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="1.25"
                    y="8"
                    width="4.75"
                    height="4.75"
                    rx="0.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                  <rect
                    x="8"
                    y="8"
                    width="4.75"
                    height="4.75"
                    rx="0.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                  />
                </svg>
              </button>

              <div className="inline-flex items-center rounded-full bg-white/80 border border-black/[0.1] px-1 py-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <button
                  type="button"
                  onClick={prevSneaker}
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
                  {activeIndex + 1} / {SNEAKERS.length}
                </span>

                <button
                  type="button"
                  onClick={nextSneaker}
                  disabled={activeIndex === SNEAKERS.length - 1}
                  aria-label="Next silhouette"
                  data-testid="next-shoe-btn"
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111] hover:bg-black/[0.05] disabled:opacity-30 disabled:pointer-events-none transition-all cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSizeModalOpen(true)}
              className="sm:hidden text-[12px] font-medium text-[#111111] underline underline-offset-4 decoration-[#111111]/35 cursor-pointer"
            >
              Find your size
            </button>
          </div>

          {/* Right: Find your size button + solid black Shop the [Model] pill with inset white price badge */}
          <div className="order-3 flex items-center justify-between sm:justify-end gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => setSizeModalOpen(true)}
              data-testid="find-size-btn"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-black/[0.12] bg-white/75 hover:bg-white hover:border-black/30 text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Find your size</span>
            </button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => setShopOpen(true)}
              data-testid="shop-model-btn"
              className="w-full sm:w-auto inline-flex items-center justify-between sm:justify-center gap-3 rounded-full bg-[#111111] hover:bg-[#232323] text-white pl-5 pr-1.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] shadow-[0_8px_20px_rgba(17,17,17,0.14)] transition-colors cursor-pointer"
            >
              <span>Shop the {sneaker.modelName}</span>
              <span className="rounded-full bg-white text-[#111111] px-3 py-1 font-mono text-[11.5px] font-semibold tabular-nums leading-none">
                ${sneaker.price}
              </span>
            </motion.button>
          </div>
        </div>
      </footer>

      {/* Editorial Product Sheet triggered by "Shop the [Model]" */}
      <AnimatePresence>
        {isShopOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Shop ${sneaker.modelName}`}
            className="fixed inset-0 z-50 flex justify-end"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShopOpen(false)}
              className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-full max-w-[440px] h-full bg-white border-l border-black/[0.08] flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6B6A66]">
                    {sneaker.sku} · EDITION {sneaker.number}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleWishlist(sneaker.id)}
                      aria-label="Toggle wishlist"
                      className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isWishlisted ? 'fill-[#D92D20] text-[#D92D20]' : 'text-[#111111]'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => setShopOpen(false)}
                      aria-label="Close product sheet"
                      className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-[#F6F5F2] border border-black/[0.05] p-6 aspect-[16/10] flex items-center justify-center relative overflow-hidden">
                  <span
                    aria-hidden="true"
                    className="absolute font-display font-black uppercase text-[64px] tracking-[-0.04em] text-[#111111]/[0.06] select-none"
                  >
                    {sneaker.wordmark}
                  </span>
                  <img
                    src={sneaker.image}
                    alt={sneaker.modelName}
                    onError={(e) => {
                      e.currentTarget.src = sneaker.fallbackSvg;
                    }}
                    className="relative z-10 w-full h-full object-contain"
                  />
                </div>

                <div className="mt-5 flex items-baseline justify-between">
                  <h2 className="font-display font-bold text-[24px] tracking-tight text-[#111111]">
                    {sneaker.modelName}
                  </h2>
                  <span className="font-mono text-[18px] font-semibold tabular-nums text-[#111111]">
                    ${sneaker.price}
                  </span>
                </div>

                <p className="text-[12.5px] font-mono text-[#6B6A66] mt-0.5">
                  {sneaker.colorway}
                </p>

                <p className="text-[13.5px] leading-relaxed text-[#444340] mt-3">
                  {sneaker.description}
                </p>

                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#6B6A66]">
                      Select EU Size
                    </span>
                    <span className="font-mono text-[11px] text-[#111111]">
                      US {activeSize.us} · {activeSize.cm} cm
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {sneaker.sizes.map((size) => {
                      const selected = size.eu === activeSize.eu;
                      return (
                        <button
                          key={size.eu}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`py-2 rounded-xl font-mono text-[12px] border transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#111111] border-black/[0.1] hover:border-black/35'
                          }`}
                        >
                          {size.eu}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-black/[0.08] space-y-2.5 text-[12px]">
                  <div className="flex justify-between gap-4">
                    <span className="font-mono text-[#6B6A66]">ORIGIN</span>
                    <span className="text-right text-[#111111]">
                      {sneaker.specs.origin}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-mono text-[#6B6A66]">UPPER</span>
                    <span className="text-right text-[#111111]">
                      {sneaker.specs.upper}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-mono text-[#6B6A66]">OUTSOLE</span>
                    <span className="text-right text-[#111111]">
                      {sneaker.specs.sole}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-mono text-[#6B6A66]">CONSTRUCTION</span>
                    <span className="text-right text-[#111111]">
                      {sneaker.specs.construction}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="font-mono text-[#6B6A66]">WEIGHT</span>
                    <span className="text-right text-[#111111]">
                      {sneaker.specs.weight}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-black/[0.07] bg-[#F6F5F2]/60">
                <button
                  type="button"
                  onClick={handleSheetAdd}
                  className={`w-full rounded-full py-3.5 px-5 text-[13.5px] font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    addedSheet
                      ? 'bg-[#1F5E3B] text-white'
                      : 'bg-[#111111] hover:bg-[#262626] text-white'
                  }`}
                >
                  {addedSheet ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Added EU {activeSize.eu} to Bag</span>
                    </>
                  ) : (
                    <span>
                      Add {sneaker.modelName} (EU {activeSize.eu}) — ${sneaker.price}
                    </span>
                  )}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
