import gsap from 'gsap';
import { Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatINR, getSneakerSku } from '../../data/sneakers';
import { useStore, type BagItem } from '../../store/useStore';

type CheckoutStep = 'form' | 'processing' | 'receipt';
type PaymentMethod = 'UPI' | 'CARD';

interface ShoeboxReceipt {
  orderId: string;
  dateLabel: string;
  fullName: string;
  address: string;
  cityPin: string;
  paymentMethod: PaymentMethod;
  items: BagItem[];
  total: number;
}

const BARCODE_WEIGHTS = [
  2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2,
  1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 2, 3, 1, 2, 1, 2,
];

function generateOrderId(): string {
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `SHL-2026-${digits}`;
}

function formatStudioDate(date: Date): string {
  return date
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase();
}

function BarcodeGraphic({ orderId }: { orderId: string }) {
  const rects: { x: number; w: number }[] = [];
  let cursor = 4;
  BARCODE_WEIGHTS.forEach((weight, idx) => {
    if (idx % 2 === 0) {
      rects.push({ x: cursor, w: weight * 2 });
    }
    cursor += weight * 2.4;
  });

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${Math.ceil(cursor + 4)} 38`}
        className="w-full max-w-[260px] h-[36px]"
        role="img"
        aria-label={`Barcode ${orderId}`}
      >
        {rects.map((bar, i) => (
          <rect
            key={i}
            x={bar.x}
            y={0}
            width={bar.w}
            height={38}
            fill="#111111"
          />
        ))}
      </svg>
      <span className="mt-1.5 text-[10px] tracking-[0.22em] text-[#555555]">
        *{orderId}*
      </span>
    </div>
  );
}

export function CheckoutModal() {
  const isCheckoutOpen = useStore((s) => s.isCheckoutOpen);
  const bag = useStore((s) => s.bag);
  const clearBag = useStore((s) => s.clearBag);
  const closeCheckout = useStore((s) => s.closeCheckout);
  const closeDetail = useStore((s) => s.closeDetail);

  const [step, setStep] = useState<CheckoutStep>('form');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [cityPin, setCityPin] = useState('');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [receipt, setReceipt] = useState<ShoeboxReceipt | null>(null);

  const backdropRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const stickerRef = useRef<HTMLDivElement>(null);
  const processTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isCheckoutOpen) {
      if (processTimerRef.current !== null) {
        window.clearTimeout(processTimerRef.current);
        processTimerRef.current = null;
      }
      return;
    }

    setStep('form');
    setReceipt(null);

    if (backdropRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.24, ease: 'power2.out', overwrite: 'auto' }
      );
    }
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { opacity: 0, scale: 0.96, y: 12 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.3,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }

    return () => {
      if (processTimerRef.current !== null) {
        window.clearTimeout(processTimerRef.current);
        processTimerRef.current = null;
      }
    };
  }, [isCheckoutOpen]);

  useEffect(() => {
    if (step === 'receipt' && stickerRef.current) {
      gsap.fromTo(
        stickerRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, [step]);

  if (!isCheckoutOpen) return null;

  const subtotal = bag.reduce(
    (sum, item) => sum + item.sneaker.price * item.quantity,
    0
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step !== 'form' || bag.length === 0) return;

    const snapshot: ShoeboxReceipt = {
      orderId: generateOrderId(),
      dateLabel: formatStudioDate(new Date()),
      fullName: fullName.trim() || 'Studio Collector',
      address: address.trim() || '14 Atelier Lane',
      cityPin: cityPin.trim() || 'Bengaluru · 560038',
      paymentMethod,
      items: bag.map((item) => ({ ...item })),
      total: subtotal,
    };

    setReceipt(snapshot);
    setStep('processing');

    processTimerRef.current = window.setTimeout(() => {
      clearBag();
      setStep('receipt');
      processTimerRef.current = null;
    }, 700);
  };

  const handleContinueExploring = () => {
    closeCheckout();
    closeDetail();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="SHOELADA Express Checkout"
      data-testid="checkout-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Frosted Backdrop */}
      <div
        ref={backdropRef}
        onClick={() => {
          if (step !== 'processing') closeCheckout();
        }}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm"
      />

      {/* Centered Checkout Card (max-w-[520px]) */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-[520px] bg-white rounded-2xl shadow-2xl p-5 sm:p-6 border border-black/[0.08] max-h-[92dvh] overflow-y-auto"
      >
        {step !== 'receipt' && (
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-black/[0.07]">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373] block">
                Shoelada Dispatch
              </span>
              <h2 className="font-display font-bold text-[20px] tracking-tight text-[#111111] mt-0.5">
                {step === 'processing'
                  ? 'Authenticating Order'
                  : 'Shipping & Payment'}
              </h2>
            </div>

            {step !== 'processing' && (
              <button
                type="button"
                onClick={closeCheckout}
                aria-label="Close checkout"
                data-testid="close-checkout-btn"
                className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4 text-[#111111]" />
              </button>
            )}
          </div>
        )}

        {step === 'form' && (
          <form
            onSubmit={handleSubmit}
            data-testid="checkout-form"
            className="mt-4 space-y-4"
          >
            {/* Itemized INR Summary */}
            <div className="rounded-xl bg-[#f2f2f2]/85 border border-black/[0.06] p-3.5 space-y-2">
              {bag.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 text-[12px]"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#111111]">
                      {item.sneaker.name}
                    </span>{' '}
                    <span className="font-mono text-[11px] text-[#737373]">
                      ({item.colorway.name} · {item.size} × {item.quantity})
                    </span>
                  </div>
                  <span className="font-mono font-medium text-[#111111] tabular-nums shrink-0">
                    {formatINR(item.sneaker.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-black/[0.07] flex items-center justify-between text-[13px] font-semibold">
                <span>Total (Complimentary Courier)</span>
                <span
                  data-testid="checkout-total"
                  className="font-mono tabular-nums"
                >
                  {formatINR(subtotal)}
                </span>
              </div>
            </div>

            {/* Shipping Fields */}
            <div className="space-y-2.5">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  data-testid="checkout-input-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Rohan Kapoor"
                  className="w-full rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3.5 py-2.5 text-[13px] text-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373] mb-1"
                >
                  Address
                </label>
                <input
                  id="checkout-address"
                  data-testid="checkout-input-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14 Atelier Lane, Indiranagar"
                  className="w-full rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3.5 py-2.5 text-[13px] text-[#111111] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-city"
                  className="block font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373] mb-1"
                >
                  City / PIN
                </label>
                <input
                  id="checkout-city"
                  data-testid="checkout-input-city"
                  type="text"
                  required
                  value={cityPin}
                  onChange={(e) => setCityPin(e.target.value)}
                  placeholder="Bengaluru · 560038"
                  className="w-full rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3.5 py-2.5 text-[13px] text-[#111111] focus:outline-none"
                />
              </div>
            </div>

            {/* Payment Toggle: UPI | Card */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#737373]">
                  Payment Method
                </span>
                <div
                  role="group"
                  aria-label="Payment method"
                  className="inline-flex rounded-full bg-[#f2f2f2] border border-black/[0.08] p-0.5"
                >
                  {(['UPI', 'CARD'] as PaymentMethod[]).map((method) => {
                    const active = paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        aria-pressed={active}
                        data-testid={`payment-toggle-${method.toLowerCase()}`}
                        className={`px-3 py-1 rounded-full font-mono text-[10px] tracking-[0.1em] transition-all cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white font-medium'
                            : 'text-[#737373] hover:text-[#111111]'
                        }`}
                      >
                        {method === 'UPI' ? 'UPI' : 'Card'}
                      </button>
                    );
                  })}
                </div>
              </div>

              {paymentMethod === 'UPI' ? (
                <input
                  aria-label="UPI ID"
                  data-testid="checkout-input-upi"
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="rohan@upi"
                  className="w-full rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3.5 py-2.5 font-mono text-[12.5px] text-[#111111] focus:outline-none"
                />
              ) : (
                <div className="grid grid-cols-12 gap-2.5">
                  <input
                    aria-label="Card number"
                    data-testid="checkout-input-card"
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 •••• •••• 8910"
                    className="col-span-6 rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3 py-2.5 font-mono text-[12px] text-[#111111] focus:outline-none"
                  />
                  <input
                    aria-label="Card expiry"
                    data-testid="checkout-input-expiry"
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    placeholder="08/29"
                    className="col-span-3 rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3 py-2.5 font-mono text-[12px] text-[#111111] focus:outline-none"
                  />
                  <input
                    aria-label="Card CVV"
                    data-testid="checkout-input-cvv"
                    type="password"
                    required
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    placeholder="412"
                    className="col-span-3 rounded-xl bg-[#fafafa] border border-black/[0.1] focus:border-[#111111] px-3 py-2.5 font-mono text-[12px] text-[#111111] focus:outline-none"
                  />
                </div>
              )}
            </div>

            <button
              type="submit"
              data-testid="checkout-submit-btn"
              className="w-full rounded-full bg-[#111111] hover:bg-[#242424] text-white py-3.5 text-[13.5px] font-medium transition-all cursor-pointer active:scale-[0.99] shadow-[0_12px_26px_rgba(17,17,17,0.16)]"
            >
              Place Order · {formatINR(subtotal)}
            </button>
          </form>
        )}

        {step === 'processing' && (
          <div
            data-testid="checkout-processing"
            className="py-14 flex flex-col items-center justify-center text-center"
          >
            <Loader2 className="w-7 h-7 text-[#111111] animate-spin" />
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#111111] mt-4">
              Printing Digital Shoebox Label...
            </p>
          </div>
        )}

        {step === 'receipt' && receipt && (
          <div data-testid="checkout-receipt-step">
            <div className="flex items-center justify-between mb-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#737373]">
                Digital Shoebox Label Ready
              </span>
              <button
                type="button"
                onClick={closeCheckout}
                aria-label="Close receipt"
                data-testid="close-receipt-btn"
                className="w-8 h-8 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4 text-[#111111]" />
              </button>
            </div>

            {/* Authentic Minimalist Shoelada Shoebox Sticker */}
            <div
              ref={stickerRef}
              data-testid="shoebox-label-sticker"
              className="border-2 border-black bg-[#fafafa] p-5 font-mono text-[#111111]"
            >
              {/* Top Header: SHOELADA Emblem + Order ID & Date */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-black">
                <div className="flex items-center gap-2.5">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <defs>
                      <mask id="label-shoelada-mark">
                        <circle cx="11" cy="11" r="10" fill="white" />
                        <path
                          d="M4.5 13.5 L11.5 6.5 L14.2 6.5 L7.2 13.5 Z"
                          fill="black"
                        />
                        <path
                          d="M9.8 15.2 L16.2 8.8 L17.6 10.2 L12.6 15.2 Z"
                          fill="black"
                        />
                      </mask>
                    </defs>
                    <circle
                      cx="11"
                      cy="11"
                      r="10"
                      fill="#111111"
                      mask="url(#label-shoelada-mark)"
                    />
                  </svg>
                  <span className="font-display font-extrabold uppercase tracking-[0.22em] text-[15px] leading-none">
                    SHOELADA
                  </span>
                </div>

                <div className="text-right leading-tight">
                  <span
                    data-testid="receipt-order-id"
                    className="block text-[12px] font-bold tracking-[0.06em]"
                  >
                    {receipt.orderId}
                  </span>
                  <span
                    data-testid="receipt-date"
                    className="block text-[10px] text-[#555555] mt-0.5"
                  >
                    {receipt.dateLabel}
                  </span>
                </div>
              </div>

              {/* Dispatch Recipient Strip */}
              <div className="py-2.5 border-b border-black/20 text-[10px] uppercase tracking-[0.08em] text-[#444444] flex flex-wrap justify-between gap-2">
                <span>TO: {receipt.fullName}</span>
                <span>
                  {receipt.cityPin} · {receipt.paymentMethod}
                </span>
              </div>

              {/* Bold Itemized Manifest */}
              <div className="py-3.5 space-y-3 border-b-2 border-black">
                {receipt.items.map((item) => {
                  const sku = getSneakerSku(
                    item.sneaker,
                    item.colorway.skuSuffix
                  );
                  return (
                    <div
                      key={item.key}
                      data-testid={`receipt-item-${sku}`}
                      className="flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-[13px] font-bold uppercase tracking-[0.03em] text-[#111111]">
                          {item.sneaker.name}{' '}
                          {item.quantity > 1 ? `×${item.quantity}` : ''}
                        </div>
                        <div className="text-[10.5px] font-semibold text-[#444444] mt-0.5">
                          {item.colorway.name.toUpperCase()} · {item.size} ·{' '}
                          {sku}
                        </div>
                      </div>
                      <span className="text-[12.5px] font-bold tabular-nums shrink-0">
                        {formatINR(item.sneaker.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}

                <div className="pt-2.5 border-t border-dashed border-black/30 flex items-center justify-between text-[13px] font-bold">
                  <span>TOTAL PAID (INR)</span>
                  <span className="tabular-nums">
                    {formatINR(receipt.total)}
                  </span>
                </div>
              </div>

              {/* Barcode & Studio Footer */}
              <div className="pt-4">
                <BarcodeGraphic orderId={receipt.orderId} />
                <p className="mt-3 text-center text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#111111]">
                  MADE FOR THE STUDIO · INDIA
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleContinueExploring}
              data-testid="continue-exploring-btn"
              className="mt-5 w-full rounded-full bg-[#111111] hover:bg-[#242424] text-white py-3.5 text-[13px] font-semibold uppercase tracking-[0.14em] transition-all cursor-pointer active:scale-[0.99]"
            >
              CONTINUE EXPLORING
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
