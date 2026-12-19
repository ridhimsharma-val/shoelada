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
      aria-label="Flagship silhouettes grid overview"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12 py-4 sm:py-6 overflow-y-auto"
    >
      <div className="flex items-baseline justify-between mb-5 border-b border-black/[0.08] pb-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B6A66]">
            ARCHIVE · 01—04
          </span>
          <h2 className="font-display font-bold text-[22px] sm:text-[26px] tracking-[-0.025em] text-[#111111]">
            Flagship Silhouettes
          </h2>
        </div>
        <span className="font-mono text-[11px] text-[#6B6A66] hidden sm:inline">
          Select any profile to inspect on stage
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {SNEAKERS.map((shoe, idx) => {
          const isCurrent = idx === activeIndex;
          const isWishlisted = wishlist.includes(shoe.id);
          const isAdded = addedId === shoe.id;

          return (
            <motion.article
              key={shoe.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04, duration: 0.28 }}
              onClick={() => {
                setActiveIndex(idx);
                setViewMode('stage');
              }}
              className={`group relative rounded-2xl bg-white/90 border p-4 flex flex-col justify-between transition-all duration-200 cursor-pointer hover:shadow-lg hover:-translate-y-0.5 ${
                isCurrent ? 'border-[#111111] shadow-md' : 'border-black/[0.07]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-[#6B6A66]">
                    {shoe.number}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#6B6A66]">
                    {shoe.sku}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(shoe.id);
                  }}
                  aria-label={`Toggle wishlist for ${shoe.modelName}`}
                  className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#D92D20] text-[#D92D20]' : 'text-[#111111]/60'
                    }`}
                    strokeWidth={1.75}
                  />
                </button>
              </div>

              <div className="relative my-4 aspect-[16/9] rounded-xl bg-[#F6F5F2] flex items-center justify-center p-3 overflow-hidden">
                <span
                  aria-hidden="true"
                  className="absolute font-display font-black uppercase text-[44px] tracking-[-0.04em] text-[#111111]/[0.06] select-none"
                >
                  {shoe.wordmark}
                </span>
                <img
                  src={shoe.image}
                  alt={shoe.modelName}
                  onError={(e) => {
                    e.currentTarget.src = shoe.fallbackSvg;
                  }}
                  className="relative z-10 w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-[17px] tracking-[-0.015em] text-[#111111]">
                    {shoe.modelName}
                  </h3>
                  <span className="font-mono text-[13px] font-medium tabular-nums text-[#111111]">
                    ${shoe.price}
                  </span>
                </div>

                <p className="text-[11.5px] text-[#6B6A66] mt-0.5 truncate">
                  {shoe.colorway} · {shoe.sizeRange}
                </p>

                <div className="mt-3.5 pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#111111]/75 group-hover:text-[#111111]">
                    <span>Inspect</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, shoe)}
                    className={`rounded-full px-3.5 py-1.5 text-[11.5px] font-medium transition-colors cursor-pointer ${
                      isAdded
                        ? 'bg-[#1F5E3B] text-white'
                        : 'bg-[#111111] text-white hover:bg-[#2A2A2A]'
                    }`}
                  >
                    {isAdded ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" /> Added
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
