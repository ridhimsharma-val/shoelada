import { Check, Heart } from 'lucide-react';
import { useState } from 'react';
import type { Sneaker } from '../data/sneakers';

interface FloatingQuickAddCardProps {
  sneaker: Sneaker;
  selectedEu: number;
  isWishlisted: boolean;
  onToggleWishlist: (id: Sneaker['id']) => void;
  onAddToBag: (sneaker: Sneaker, euSize: number) => void;
  onMouseEnterCard: () => void;
  onMouseLeaveCard: () => void;
}

export function FloatingQuickAddCard({
  sneaker,
  selectedEu,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onMouseEnterCard,
  onMouseLeaveCard,
}: FloatingQuickAddCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToBag(sneaker, selectedEu);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      data-testid="floating-quick-add-card"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseEnter={onMouseEnterCard}
      onMouseLeave={onMouseLeaveCard}
      className="animate-card-reveal w-[308px] sm:w-[332px] bg-white/95 backdrop-blur-md rounded-xl shadow-xl border border-black/[0.07] p-3.5 sm:p-4 text-left pointer-events-auto"
    >
      {/* Top section: Thumbnail + SKU/Model/Colorway + Wishlist heart */}
      <div className="flex items-start gap-3">
        <div className="w-[68px] h-[52px] shrink-0 rounded-lg bg-[#F5F4F1] border border-black/[0.05] flex items-center justify-center p-1.5 overflow-hidden">
          <img
            src={sneaker.image}
            alt={sneaker.modelName}
            className="w-full h-full object-contain no-select-drag"
            draggable={false}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-[#6B6A66]">
              {sneaker.sku}
            </span>
          </div>
          <h3 className="font-display font-bold text-[15px] tracking-[-0.01em] text-[#111111] leading-tight mt-0.5">
            {sneaker.wordmark}
          </h3>
          <p className="text-[11px] text-[#6B6A66] leading-snug mt-0.5">
            {sneaker.colorway} · <span className="whitespace-nowrap">{sneaker.sizeRange}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(sneaker.id);
          }}
          aria-label={isWishlisted ? `Remove ${sneaker.modelName} from wishlist` : `Save ${sneaker.modelName} to wishlist`}
          className="w-8 h-8 -mt-0.5 -mr-1 shrink-0 rounded-full flex items-center justify-center hover:bg-black/[0.05] active:scale-90 transition-all cursor-pointer"
        >
          <Heart
            className={`w-[16px] h-[16px] transition-colors ${
              isWishlisted ? 'fill-[#D92D20] text-[#D92D20]' : 'text-[#111111]/65'
            }`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Hairline separator */}
      <div className="h-px w-full bg-black/[0.07] my-3" />

      {/* Bottom section: Price + Add to bag pill */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-[16px] font-semibold tracking-tight tabular-nums text-[#111111] leading-none">
            ${sneaker.price}
          </span>
          <span className="font-mono text-[9.5px] text-[#6B6A66] mt-1">
            EU {selectedEu} selected
          </span>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          data-testid="quick-add-to-bag-btn"
          className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-medium tracking-[-0.01em] transition-all cursor-pointer active:scale-[0.97] ${
            justAdded
              ? 'bg-[#1F5E3B] text-white'
              : 'bg-[#111111] text-white hover:bg-[#272727]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" strokeWidth={2.2} />
              <span>Added</span>
            </>
          ) : (
            <span>Add to bag</span>
          )}
        </button>
      </div>
    </div>
  );
}
