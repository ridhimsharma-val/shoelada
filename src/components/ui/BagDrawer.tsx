import gsap from 'gsap';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { formatINR, getSneakerSku } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

export function BagDrawer() {
  const isBagOpen = useStore((s) => s.isBagOpen);
  const bag = useStore((s) => s.bag);
  const toggleBag = useStore((s) => s.toggleBag);
  const updateBagQty = useStore((s) => s.updateBagQty);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const openCheckout = useStore((s) => s.openCheckout);

  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isBagOpen) return;

    if (backdropRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.25, ease: 'power2.out', overwrite: 'auto' }
      );
    }
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: '100%' },
        { x: '0%', duration: 0.38, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, [isBagOpen]);

  if (!isBagOpen) return null;

  const subtotal = bag.reduce(
    (sum, item) => sum + item.sneaker.price * item.quantity,
    0
  );
  const totalQty = bag.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="शू Shopping Bag"
      data-testid="bag-drawer"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Frosted Studio Backdrop */}
      <div
        ref={backdropRef}
        onClick={toggleBag}
        className="fixed inset-0 bg-black/25 backdrop-blur-sm"
      />

      {/* Right Slide-Over Panel (max-w-[400px]) */}
      <aside
        ref={panelRef}
        className="relative z-10 w-full max-w-[400px] h-full bg-white border-l border-black/[0.08] flex flex-col justify-between shadow-2xl"
      >
        {/* Top Drawer Header */}
        <div className="px-6 py-5 border-b border-black/[0.08] flex items-center justify-between">
          <div>
            <span className="font-hindi font-extrabold text-[22px] leading-[1.25] text-[#141414] block">
              शू
            </span>
            <p className="font-sans text-[12px] font-medium text-black/60 tabular-nums mt-0.5">
              Shopping Bag ({totalQty})
            </p>
          </div>
          <button
            type="button"
            onClick={toggleBag}
            aria-label="Close bag"
            data-testid="close-bag-btn"
            className="w-8 h-8 rounded-full hover:bg-black/[0.05] active:scale-[0.985] flex items-center justify-center cursor-pointer transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            <X className="w-4 h-4 text-[#141414]" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {bag.length === 0 ? (
            <div
              data-testid="empty-bag-state"
              className="h-full flex flex-col items-center justify-center text-center py-16"
            >
              <div className="w-12 h-12 rounded-full bg-[var(--bg-surface)] flex items-center justify-center mb-3 theme-transition">
                <ShoppingBag className="w-5 h-5 text-black/50" />
              </div>
              <p className="font-display text-[15px] font-semibold text-[#141414]">
                Your शू bag is empty
              </p>
              <p className="font-sans text-[13px] leading-relaxed text-black/60 mt-1 max-w-[240px] text-pretty">
                Select any flagship silhouette and size to add a pair to your bag.
              </p>
            </div>
          ) : (
            bag.map((item) => (
              <div
                key={item.key}
                data-testid={`bag-item-${item.key}`}
                className="flex gap-3.5 pb-4 border-b border-black/[0.08]"
              >
                <div className="w-20 h-16 rounded-xl bg-[var(--bg-surface)] theme-transition border border-black/[0.06] p-1.5 flex items-center justify-center shrink-0">
                  <img
                    src={item.colorway.image ?? item.sneaker.image}
                    alt={`${item.sneaker.name} — ${item.colorway.name}`}
                    style={{ filter: item.colorway.filter }}
                    onError={(e) => {
                      e.currentTarget.src = item.sneaker.fallbackSvg;
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-tech text-[11px] text-black/55 tabular-nums">
                        {getSneakerSku(item.sneaker, item.colorway.skuSuffix)}
                      </span>
                      <h3 className="font-display font-semibold text-[15px] tracking-[-0.015em] text-[#141414]">
                        {item.sneaker.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromBag(item.key)}
                      aria-label={`Remove ${item.sneaker.name}`}
                      data-testid={`remove-item-${item.key}`}
                      className="p-1 text-black/45 hover:text-[#ef4444] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="font-sans text-[12px] text-black/60 mt-0.5 flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: item.colorway.hex }}
                      aria-hidden="true"
                    />
                    <span>{item.colorway.name}</span>
                    <span>·</span>
                    <span className="font-sans text-[#141414] font-medium tabular-nums">
                      {item.size}
                    </span>
                  </p>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-black/[0.08] px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.key, -1)}
                        aria-label="Decrease quantity"
                        data-testid={`dec-qty-${item.key}`}
                        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] active:scale-[0.985] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span
                        data-testid={`qty-${item.key}`}
                        className="px-2 font-sans text-[12px] font-medium tabular-nums text-[#141414]"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.key, 1)}
                        aria-label="Increase quantity"
                        data-testid={`inc-qty-${item.key}`}
                        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] active:scale-[0.985] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-display text-[14px] font-semibold tabular-nums text-[#141414]">
                      {formatINR(item.sneaker.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Subtotal & Solid Checkout Pill Button */}
        <div className="px-6 py-5 border-t border-black/[0.08] bg-[var(--bg-surface)] theme-transition">
          <div className="flex items-center justify-between font-sans text-[13px] mb-1">
            <span className="text-black/60">Express Atelier Courier</span>
            <span className="font-sans text-[12px] font-medium text-[#141414]">
              Complimentary
            </span>
          </div>
          <div className="flex items-center justify-between font-display text-[16px] font-bold mb-4">
            <span>Subtotal</span>
            <span
              data-testid="bag-subtotal"
              className="font-display font-bold tabular-nums"
            >
              {formatINR(subtotal)}
            </span>
          </div>
          <button
            type="button"
            disabled={bag.length === 0}
            onClick={openCheckout}
            data-testid="checkout-btn"
            className="w-full rounded-full bg-[#141414] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] disabled:opacity-35 disabled:pointer-events-none text-white py-3.5 font-sans text-[14px] font-semibold theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
          >
            Checkout
          </button>
        </div>
      </aside>
    </div>
  );
}
