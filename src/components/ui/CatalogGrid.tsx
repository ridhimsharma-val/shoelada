import { ArrowUpRight, Check, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { SNEAKERS, type Sneaker } from '../../data/sneakers';
import { resolveEuForSneaker, useStore } from '../../store/useStore';

export function CatalogGrid() {
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedSize = useStore((s) => s.selectedSize);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setViewMode = useStore((s) => s.setViewMode);
  const addToBag = useStore((s) => s.addToBag);

  const [addedId, setAddedId] = useState<string | null>(null);

  const handleQuickAdd = (e: React.MouseEvent, sneaker: Sneaker) => {
    e.stopPropagation();
    const eu = resolveEuForSneaker(sneaker, selectedSize.eu);
    addToBag(sneaker, eu);
    setAddedId(sneaker.id);
    window.setTimeout(() => setAddedId(null), 1100);
  };

  return (
    <motion.section
      data-testid="grid-catalog-view"
      aria-label="Flagship silhouettes 2x2 architectural grid"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 w-full max-w-[960px] mx-auto px-5 sm:px-8 py-4 sm:py-6 overflow-y-auto"
    >
      <div className="flex items-baseline justify-between mb-5 border-b border-black/[0.08] pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
            ARCHIVE · 2×2 COLLECTION
          </span>
          <h2 className="font-display font-bold text-[22px] sm:text-[26px] tracking-[-0.025em] text-[#111111]">
            Flagship Silhouettes
          </h2>
        </div>
        <span className="font-mono text-[11px] text-[#737373] hidden sm:inline">
          Click any card to inspect on stage
        </span>
      </div>

      {/* Clean 2x2 architectural grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {SNEAKERS.map((shoe, idx) => {
          const isCurrent = idx === activeIndex;
          const isWishlisted = wishlist.includes(shoe.id);
          const isAdded = addedId === shoe.id;

          return (
            <motion.article
              key={shoe.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.3 }}
              onClick={() => {
                setActiveIndex(idx);
                setViewMode('stage');
              }}
              className={`group relative rounded-2xl bg-white/95 border p-5 flex flex-col justify-between transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
                isCurrent ? 'border-[#111111] shadow-md' : 'border-black/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-block rounded bg-[#f6f6f6] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#737373]">
                  {shoe.sku}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(shoe.id);
                  }}
                  aria-label={`Toggle wishlist for ${shoe.modelName}`}
                  className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#ef4444] text-[#ef4444]' : 'text-[#111111]/60'
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
              </div>

              <div className="relative my-4 aspect-[16/9] rounded-xl bg-[#f6f6f6] flex items-center justify-center p-4 overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute font-display font-black uppercase text-[56px] sm:text-[64px] tracking-tight text-[#0a0a0a]/[0.07] select-none"
                >
                  {shoe.bigWord}
                </span>
                <img
                  src={shoe.image}
                  alt={shoe.modelName}
                  onError={(e) => {
                    e.currentTarget.src = shoe.fallbackSvg;
                  }}
                  className="relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-[0_12px_18px_rgba(0,0,0,0.14)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-[18px] tracking-[-0.015em] text-[#111111]">
                    {shoe.modelName}
                  </h3>
                  <span className="font-mono text-[14px] font-semibold tabular-nums text-[#111111]">
                    ${shoe.price}
                  </span>
                </div>

                <p className="text-[12px] text-[#737373] mt-0.5">
                  {shoe.colorway} · {shoe.sizeRange}
                </p>

                <div className="mt-4 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#111111]/75 group-hover:text-[#111111]">
                    <span>View on stage</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, shoe)}
                    className="rounded-full bg-[#111111] hover:bg-[#262626] text-white px-4 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer"
                  >
                    {isAdded ? (
                      <span className="inline-flex items-center gap-1">
                        <span>Added</span>
                        <Check className="w-3 h-3" />
                      </span>
                    ) : (
                      'Add to bag'
                    )}
                  </button>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </motion.section>
  );
}
