import { ArrowRight, X } from 'lucide-react';
import type { Sneaker } from '../data/sneakers';

interface MenuDrawerProps {
  open: boolean;
  sneakers: Sneaker[];
  activeIndex: number;
  wishlistCount: number;
  onClose: () => void;
  onSelectSneaker: (index: number) => void;
  onOpenGrid: () => void;
  onOpenSizeFinder: () => void;
}

export function MenuDrawer({
  open,
  sneakers,
  activeIndex,
  wishlistCount,
  onClose,
  onSelectSneaker,
  onOpenGrid,
  onOpenSizeFinder,
}: MenuDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shoelada navigation menu"
      className="fixed inset-0 z-50 flex"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-left relative z-10 w-full max-w-[360px] h-full bg-[#F6F5F2] border-r border-black/[0.08] p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-black/[0.08]">
            <span className="font-display font-extrabold lowercase tracking-[-0.045em] text-[22px]">
              shoelada
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="w-9 h-9 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B6A66] mb-3">
              Flagship Silhouettes
            </p>
            <nav className="space-y-1.5">
              {sneakers.map((shoe, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={shoe.id}
                    type="button"
                    onClick={() => {
                      onSelectSneaker(idx);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                      isActive ? 'bg-white shadow-xs border border-black/[0.08]' : 'hover:bg-black/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10.5px] text-[#6B6A66]">
                        {shoe.number}
                      </span>
                      <div>
                        <div className="font-display font-bold text-[15px] text-[#111111]">
                          {shoe.wordmark}
                        </div>
                        <div className="text-[11px] text-[#6B6A66]">{shoe.colorway}</div>
                      </div>
                    </div>
                    <span className="font-mono text-[12px] text-[#111111]">${shoe.price}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-black/[0.08] space-y-2">
            <button
              type="button"
              onClick={() => {
                onOpenGrid();
                onClose();
              }}
              className="w-full flex items-center justify-between py-2 text-[14px] font-medium text-[#111111] hover:opacity-70 cursor-pointer"
            >
              <span>Studio Archive Grid</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSizeFinder();
              }}
              className="w-full flex items-center justify-between py-2 text-[14px] font-medium text-[#111111] hover:opacity-70 cursor-pointer"
            >
              <span>Last &amp; Size Calibration</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center justify-between py-2 text-[13px] text-[#6B6A66]">
              <span>Saved Silhouettes</span>
              <span className="font-mono text-[#111111]">{wishlistCount}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-black/[0.08] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6A66]">
          <span>Atelier · Marche &amp; Porto</span>
          <span>Edition 2026</span>
        </div>
      </aside>
    </div>
  );
}
