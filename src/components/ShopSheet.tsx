import { Check, Heart, X } from 'lucide-react';
import { useState } from 'react';
import type { SizeOption, Sneaker } from '../data/sneakers';

interface ShopSheetProps {
  open: boolean;
  sneaker: Sneaker;
  selectedEu: number;
  isWishlisted: boolean;
  onSelectSize: (size: SizeOption) => void;
  onToggleWishlist: (id: Sneaker['id']) => void;
  onAddToBag: (sneaker: Sneaker, euSize: number) => void;
  onClose: () => void;
}

export function ShopSheet({
  open,
  sneaker,
  selectedEu,
  isWishlisted,
  onSelectSize,
  onToggleWishlist,
  onAddToBag,
  onClose,
}: ShopSheetProps) {
  const [added, setAdded] = useState(false);

  if (!open) return null;

  const activeSize =
    sneaker.sizes.find((s) => s.eu === selectedEu) ??
    sneaker.sizes.find((s) => s.eu === 42) ??
    sneaker.sizes[0];

  const handleAdd = () => {
    onAddToBag(sneaker, activeSize.eu);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Shop ${sneaker.modelName}`}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-right relative z-10 w-full max-w-[440px] h-full bg-white border-l border-black/[0.08] flex flex-col justify-between shadow-2xl overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#6B6A66]">
              {sneaker.sku} · EDITION {sneaker.number}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onToggleWishlist(sneaker.id)}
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
                onClick={onClose}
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
              className="relative z-10 w-full h-full object-contain"
            />
          </div>

          <div className="mt-5 flex items-baseline justify-between">
            <h2 className="font-display font-bold text-[24px] tracking-tight text-[#111111]">
              {sneaker.wordmark}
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

          {/* Size selection */}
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
                    onClick={() => onSelectSize(size)}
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

          {/* Atelier Specifications */}
          <div className="mt-6 pt-5 border-t border-black/[0.08] space-y-2.5 text-[12px]">
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#6B6A66]">ORIGIN</span>
              <span className="text-right text-[#111111]">{sneaker.specs.origin}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#6B6A66]">UPPER</span>
              <span className="text-right text-[#111111]">{sneaker.specs.upper}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#6B6A66]">OUTSOLE</span>
              <span className="text-right text-[#111111]">{sneaker.specs.sole}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#6B6A66]">CONSTRUCTION</span>
              <span className="text-right text-[#111111]">{sneaker.specs.construction}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#6B6A66]">WEIGHT</span>
              <span className="text-right text-[#111111]">{sneaker.specs.weight}</span>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-black/[0.07] bg-[#F6F5F2]/60">
          <button
            type="button"
            onClick={handleAdd}
            className={`w-full rounded-full py-3.5 px-5 text-[13.5px] font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
              added
                ? 'bg-[#1F5E3B] text-white'
                : 'bg-[#111111] hover:bg-[#262626] text-white'
            }`}
          >
            {added ? (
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
      </aside>
    </div>
  );
}
