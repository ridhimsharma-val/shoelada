import { Check, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type { Sneaker } from '../../data/sneakers';
import { resolveEuForSneaker, useStore } from '../../store/useStore';

interface FloatingCardProps {
  sneaker: Sneaker;
  onMouseEnterCard: () => void;
  onMouseLeaveCard: () => void;
}

export function FloatingCard({
  sneaker,
  onMouseEnterCard,
  onMouseLeaveCard,
}: FloatingCardProps) {
  const selectedSize = useStore((s) => s.selectedSize);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWishlist = useStore((s) => s.toggleWishlist);
  const addToBag = useStore((s) => s.addToBag);

  const [justAdded, setJustAdded] = useState(false);

  const selectedEu = resolveEuForSneaker(sneaker, selectedSize.eu);
  const isWishlisted = wishlist.includes(sneaker.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToBag(sneaker, selectedEu);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <motion.div
      data-testid="floating-quick-add-card"
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.78 }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseEnter={onMouseEnterCard}
      onMouseLeave={onMouseLeaveCard}
      className="w-[280px] bg-white rounded-xl shadow-xl border border-black/5 p-4 text-left pointer-events-auto"
    >
      <div className="flex items-start gap-3">
        <div className="w-[58px] h-[46px] shrink-0 rounded-lg bg-[#f6f6f6] border border-black/5 flex items-center justify-center p-1.5 overflow-hidden">
          <img
            src={sneaker.image}
            alt={sneaker.modelName}
            onError={(e) => {
              e.currentTarget.src = sneaker.fallbackSvg;
            }}
            className="w-full h-full object-contain no-select-drag"
            draggable={false}
          />
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-block rounded bg-[#f6f6f6] px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#737373]">
            {sneaker.sku}
          </span>
          <h3 className="font-display font-bold text-[15px] tracking-[-0.01em] text-[#111111] leading-tight mt-1">
            {sneaker.modelName}
          </h3>
          <p className="text-[11px] text-[#737373] leading-snug mt-0.5">
            {sneaker.colorway} ·{' '}
            <span className="whitespace-nowrap">{sneaker.sizeRange}</span>
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(sneaker.id);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${sneaker.modelName} from wishlist`
              : `Save ${sneaker.modelName} to wishlist`
          }
          className="w-7 h-7 -mt-0.5 -mr-1 shrink-0 rounded-full flex items-center justify-center hover:bg-black/[0.05] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-[15px] h-[15px] transition-colors ${
              isWishlisted ? 'fill-[#ef4444] text-[#ef4444]' : 'text-[#111111]/65'
            }`}
            strokeWidth={1.75}
          />
        </motion.button>
      </div>

      <div className="h-px w-full bg-black/[0.06] my-3" />

      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col">
          <span className="text-[16px] font-semibold tracking-tight tabular-nums text-[#111111] leading-none">
            ${sneaker.price}
          </span>
          <span className="font-mono text-[9.5px] text-[#737373] mt-1">
            EU {selectedEu}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={handleAdd}
          data-testid="quick-add-to-bag-btn"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111111] hover:bg-[#262626] text-white px-4 py-2 text-[12px] font-medium tracking-[-0.01em] transition-colors cursor-pointer"
        >
          {justAdded ? (
            <>
              <span>Added</span>
              <Check className="w-3.5 h-3.5" strokeWidth={2.25} />
            </>
          ) : (
            <span>Add to bag</span>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
