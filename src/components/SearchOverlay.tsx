import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Sneaker } from '../data/sneakers';

interface SearchOverlayProps {
  open: boolean;
  sneakers: Sneaker[];
  onClose: () => void;
  onSelectSneaker: (index: number) => void;
}

export function SearchOverlay({
  open,
  sneakers,
  onClose,
  onSelectSneaker,
}: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const filtered = sneakers
    .map((shoe, idx) => ({ shoe, idx }))
    .filter(({ shoe }) => {
      if (!q) return true;
      return (
        shoe.wordmark.toLowerCase().includes(q) ||
        shoe.sku.toLowerCase().includes(q) ||
        shoe.colorway.toLowerCase().includes(q) ||
        shoe.description.toLowerCase().includes(q)
      );
    });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search silhouettes"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
      />

      <div className="relative z-10 w-full max-w-[540px] rounded-2xl bg-white shadow-2xl border border-black/[0.08] overflow-hidden animate-card-reveal">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.07]">
          <Search className="w-4 h-4 text-[#6B6A66] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filtered.length > 0) {
                onSelectSneaker(filtered[0].idx);
                onClose();
              }
            }}
            placeholder="Search by model, SKU, or material (e.g. LUXE, Suede, SLD-04)..."
            className="w-full bg-transparent text-[14px] text-[#111111] placeholder:text-[#6B6A66]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-full hover:bg-black/[0.05] cursor-pointer"
          >
            <X className="w-4 h-4 text-[#6B6A66]" />
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-[13px] text-[#6B6A66]">
              No matching shoelada silhouettes found for “{query}”.
            </div>
          ) : (
            filtered.map(({ shoe, idx }) => (
              <button
                key={shoe.id}
                type="button"
                onClick={() => {
                  onSelectSneaker(idx);
                  onClose();
                }}
                className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-[#F6F5F2] transition-colors text-left cursor-pointer"
              >
                <div className="w-16 h-11 rounded-lg bg-[#F6F5F2] border border-black/[0.05] p-1 flex items-center justify-center shrink-0">
                  <img
                    src={shoe.image}
                    alt={shoe.modelName}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-[14px] text-[#111111]">
                      {shoe.wordmark}
                    </span>
                    <span className="font-mono text-[10px] text-[#6B6A66]">
                      {shoe.sku}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6B6A66] truncate">
                    {shoe.colorway} · {shoe.sizeRange}
                  </p>
                </div>
                <span className="font-mono text-[13px] font-medium text-[#111111]">
                  ${shoe.price}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
