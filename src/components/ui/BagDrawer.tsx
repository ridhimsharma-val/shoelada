import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useStore } from '../../store/useStore';

export function BagDrawer() {
  const isBagOpen = useStore((s) => s.isBagOpen);
  const bag = useStore((s) => s.bag);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const updateBagQty = useStore((s) => s.updateBagQty);
  const removeFromBag = useStore((s) => s.removeFromBag);

  const [checkedOut, setCheckedOut] = useState(false);

  const subtotal = bag.reduce(
    (sum, item) => sum + item.sneaker.price * item.quantity,
    0
  );
  const totalQty = bag.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <AnimatePresence>
      {isBagOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-[400px] h-full bg-white border-l border-black/[0.08] flex flex-col justify-between shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-black/[0.07] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 text-[#111111]" />
                <h2 className="font-display font-bold text-[17px] tracking-tight text-[#111111]">
                  Shopping Bag
                </h2>
                <span className="font-mono text-[11px] text-[#6B6A66]">
                  ({totalQty})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close bag"
                className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {bag.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-12 h-12 rounded-full bg-[#F6F5F2] flex items-center justify-center mb-3">
                    <ShoppingBag className="w-5 h-5 text-[#6B6A66]" />
                  </div>
                  <p className="text-[14px] font-medium text-[#111111]">
                    Your shoelada bag is empty
                  </p>
                  <p className="text-[12px] text-[#6B6A66] mt-1 max-w-[230px]">
                    Hover or tap any sneaker on the studio stage to quick-add a silhouette.
                  </p>
                </div>
              ) : (
                bag.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3.5 pb-4 border-b border-black/[0.06]"
                  >
                    <div className="w-20 h-16 rounded-xl bg-[#F6F5F2] border border-black/[0.05] p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={item.sneaker.image}
                        alt={item.sneaker.modelName}
                        onError={(e) => {
                          e.currentTarget.src = item.sneaker.fallbackSvg;
                        }}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[10px] text-[#6B6A66]">
                            {item.sneaker.sku}
                          </span>
                          <h3 className="font-display font-bold text-[14px] text-[#111111]">
                            {item.sneaker.modelName}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromBag(item.key)}
                          aria-label={`Remove ${item.sneaker.modelName}`}
                          className="p-1 text-[#6B6A66] hover:text-[#D92D20] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-[11px] text-[#6B6A66] mt-0.5">
                        {item.sneaker.colorway} · Size EU {item.euSize}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-black/[0.12] px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 font-mono text-[11px] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateBagQty(item.key, 1)}
                            aria-label="Increase quantity"
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-black/[0.05] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono text-[13px] font-medium tabular-nums">
                          ${item.sneaker.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="px-6 py-5 border-t border-black/[0.07] bg-[#F6F5F2]/60">
              <div className="flex items-center justify-between text-[13px] mb-1">
                <span className="text-[#6B6A66]">Complimentary Studio Courier</span>
                <span className="font-mono text-[11px] uppercase text-[#111111]">
                  Included
                </span>
              </div>
              <div className="flex items-center justify-between text-[15px] font-semibold mb-4">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">${subtotal}</span>
              </div>
              <button
                type="button"
                disabled={bag.length === 0}
                onClick={() => {
                  setCheckedOut(true);
                  window.setTimeout(() => setCheckedOut(false), 2400);
                }}
                className="w-full rounded-full bg-[#111111] hover:bg-[#262626] disabled:opacity-35 disabled:pointer-events-none text-white py-3 text-[13px] font-medium transition-all cursor-pointer"
              >
                {checkedOut ? 'Atelier Reservation Confirmed ✓' : 'Proceed to Checkout'}
              </button>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
