import gsap from 'gsap';
import { Check, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatINR, getSneakerSku } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

interface ConfirmedOrder {
  orderNumber: string;
  itemCount: number;
  total: number;
}

function generateOrderNumber(): string {
  const code = Math.floor(1000 + Math.random() * 9000);
  return `SHL-2026-${code}`;
}

export function BagDrawer() {
  const isBagOpen = useStore((s) => s.isBagOpen);
  const bag = useStore((s) => s.bag);
  const toggleBag = useStore((s) => s.toggleBag);
  const updateBagQty = useStore((s) => s.updateBagQty);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const clearBag = useStore((s) => s.clearBag);

  const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(
    null
  );
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!isBagOpen) {
      setConfirmedOrder(null);
      return;
    }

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

  useEffect(() => {
    if (bag.length > 0 && confirmedOrder) {
      setConfirmedOrder(null);
    }
  }, [bag.length, confirmedOrder]);

  if (!isBagOpen) return null;

  const subtotal = bag.reduce(
    (sum, item) => sum + item.sneaker.price * item.quantity,
    0
  );
  const totalQty = bag.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = () => {
    if (bag.length === 0) return;
    setConfirmedOrder({
      orderNumber: generateOrderNumber(),
      itemCount: totalQty,
      total: subtotal,
    });
    clearBag();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SHOELADA Shopping Bag"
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
        <div className="px-6 py-5 border-b border-black/[0.07] flex items-center justify-between">
          <div>
            <span className="font-display font-extrabold uppercase tracking-[0.2em] text-[15px] text-[#111111]">
              SHOELADA
            </span>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373] mt-0.5">
              {confirmedOrder
                ? 'Order Confirmed'
                : `Shopping Bag (${totalQty})`}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleBag}
            aria-label="Close bag"
            data-testid="close-bag-btn"
            className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4 text-[#111111]" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {confirmedOrder ? (
            <div
              data-testid="order-confirmation"
              className="h-full flex flex-col items-center justify-center text-center py-10"
            >
              <div className="w-12 h-12 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-md">
                <Check className="w-5 h-5" strokeWidth={2.2} />
              </div>

              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                Studio Dispatch Logged
              </span>

              <h2 className="font-display font-bold text-[22px] tracking-tight text-[#111111] mt-1.5">
                Order Confirmed
              </h2>

              <div className="mt-4 w-full rounded-xl bg-[#f2f2f2] border border-black/[0.07] px-4 py-3.5">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  Order Number
                </span>
                <span
                  data-testid="order-confirmation-number"
                  className="block font-mono text-[15px] font-semibold tracking-[0.06em] text-[#111111] mt-1 tabular-nums"
                >
                  {confirmedOrder.orderNumber}
                </span>
              </div>

              <p className="text-[12.5px] leading-[1.6] text-[#555555] mt-4 max-w-[270px]">
                Thank you for ordering with SHOELADA. {confirmedOrder.itemCount}{' '}
                {confirmedOrder.itemCount === 1 ? 'pair' : 'pairs'} totaling{' '}
                <span className="font-mono font-medium text-[#111111]">
                  {formatINR(confirmedOrder.total)}
                </span>{' '}
                reserved via complimentary atelier courier.
              </p>
            </div>
          ) : bag.length === 0 ? (
            <div
              data-testid="empty-bag-state"
              className="h-full flex flex-col items-center justify-center text-center py-16"
            >
              <div className="w-12 h-12 rounded-full bg-[#f2f2f2] flex items-center justify-center mb-3">
                <ShoppingBag className="w-5 h-5 text-[#737373]" />
              </div>
              <p className="text-[14px] font-medium text-[#111111]">
                Your SHOELADA bag is empty
              </p>
              <p className="text-[12px] text-[#737373] mt-1 max-w-[230px]">
                Select any flagship silhouette and UK size to add a pair to your
                bag.
              </p>
            </div>
          ) : (
            bag.map((item) => (
              <div
                key={item.key}
                data-testid={`bag-item-${item.key}`}
                className="flex gap-3.5 pb-4 border-b border-black/[0.06]"
              >
                <div className="w-20 h-16 rounded-xl bg-[#f2f2f2] border border-black/[0.05] p-1.5 flex items-center justify-center shrink-0">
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
                      <span className="font-mono text-[10px] text-[#737373]">
                        {getSneakerSku(item.sneaker, item.colorway.skuSuffix)}
                      </span>
                      <h3 className="font-display font-bold text-[14px] text-[#111111]">
                        {item.sneaker.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromBag(item.key)}
                      aria-label={`Remove ${item.sneaker.name}`}
                      data-testid={`remove-item-${item.key}`}
                      className="p-1 text-[#737373] hover:text-[#ef4444] cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-[11px] text-[#737373] mt-0.5 flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: item.colorway.hex }}
                      aria-hidden="true"
                    />
                    <span>{item.colorway.name}</span>
                    <span>·</span>
                    <span className="font-mono text-[#111111] font-medium">
                      {item.size}
                    </span>
                  </p>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-black/[0.12] px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.key, -1)}
                        aria-label="Decrease quantity"
                        data-testid={`dec-qty-${item.key}`}
                        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span
                        data-testid={`qty-${item.key}`}
                        className="px-2 font-mono text-[11px] tabular-nums"
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateBagQty(item.key, 1)}
                        aria-label="Increase quantity"
                        data-testid={`inc-qty-${item.key}`}
                        className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-mono text-[13px] font-medium tabular-nums">
                      {formatINR(item.sneaker.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Subtotal & Solid Black Checkout Pill Button */}
        <div className="px-6 py-5 border-t border-black/[0.07] bg-[#f2f2f2]/80">
          {confirmedOrder ? (
            <button
              type="button"
              onClick={toggleBag}
              data-testid="continue-shopping-btn"
              className="w-full rounded-full bg-[#111111] hover:bg-[#262626] text-white py-3.5 text-[13.5px] font-medium transition-all cursor-pointer active:scale-[0.99]"
            >
              Continue Shopping
            </button>
          ) : (
            <>
              <div className="flex items-center justify-between text-[13px] mb-1">
                <span className="text-[#737373]">Express Atelier Courier</span>
                <span className="font-mono text-[11px] uppercase text-[#111111]">
                  Complimentary
                </span>
              </div>
              <div className="flex items-center justify-between text-[15px] font-semibold mb-4">
                <span>Subtotal</span>
                <span
                  data-testid="bag-subtotal"
                  className="font-mono tabular-nums"
                >
                  {formatINR(subtotal)}
                </span>
              </div>
              <button
                type="button"
                disabled={bag.length === 0}
                onClick={handleCheckout}
                data-testid="checkout-btn"
                className="w-full rounded-full bg-[#111111] hover:bg-[#262626] disabled:opacity-35 disabled:pointer-events-none text-white py-3.5 text-[13.5px] font-medium transition-all cursor-pointer active:scale-[0.99]"
              >
                Checkout
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
