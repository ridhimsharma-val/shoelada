import gsap from 'gsap';
import { ArrowLeft, Check } from 'lucide-react';
import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { formatINR, SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { BagDropAnimation } from '../ui/BagDropAnimation';

export function DetailView() {
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedSize = useStore((s) => s.selectedSize);
  const isAnimatingAdd = useStore((s) => s.isAnimatingAdd);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const closeDetail = useStore((s) => s.closeDetail);
  const setSelectedSize = useStore((s) => s.setSelectedSize);
  const addToBag = useStore((s) => s.addToBag);
  const setAnimatingAdd = useStore((s) => s.setAnimatingAdd);

  const [addedFeedback, setAddedFeedback] = useState(false);

  const heroShoeRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const firstMountRef = useRef(true);

  const sneaker = SNEAKERS[activeIndex];

  useLayoutEffect(() => {
    if (!heroShoeRef.current) return;

    if (firstMountRef.current) {
      firstMountRef.current = false;
      gsap.fromTo(
        heroShoeRef.current,
        { x: 140, scale: 0.94, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { x: 40, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      return;
    }

    gsap.fromTo(
      heroShoeRef.current,
      { x: 36, scale: 0.95, opacity: 0 },
      { x: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }
    );
  }, [activeIndex]);

  const handleAddToBag = () => {
    if (isAnimatingAdd) return;
    setAnimatingAdd(true);
    setAddedFeedback(true);

    if (heroShoeRef.current) {
      gsap.to(heroShoeRef.current, {
        opacity: 0,
        scale: 0.95,
        duration: 0.16,
        ease: 'power2.out',
      });
    }
  };

  const handleCatch = useCallback(() => {
    addToBag(sneaker, selectedSize);
  }, [addToBag, sneaker, selectedSize]);

  const handleDropComplete = useCallback(() => {
    setAnimatingAdd(false);
    if (heroShoeRef.current) {
      gsap.fromTo(
        heroShoeRef.current,
        { opacity: 0, scale: 0.94, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' }
      );
    }
    window.setTimeout(() => setAddedFeedback(false), 600);
  }, [setAnimatingAdd]);

  return (
    <section
      aria-label={`${sneaker.name} product detail view`}
      data-testid="split-detail-view"
      className="flex-1 w-full flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden"
    >
      {/* Left 60% Stage */}
      <div className="w-full lg:w-[60%] relative flex flex-col justify-between px-5 sm:px-8 lg:px-14 pt-20 sm:pt-24 pb-4 sm:pb-6 min-h-[360px] sm:min-h-[440px] shrink-0 lg:shrink overflow-hidden">
        {/* Top-left: Back to Collection trigger */}
        <div className="relative z-30 flex items-center justify-between">
          <button
            type="button"
            onClick={closeDetail}
            data-testid="back-to-collection-btn"
            className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.08] hover:border-black/30 px-4 py-2 text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Back to Collection</span>
          </button>

          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
            {sneaker.id} / 06 · {sneaker.sku}
          </span>
        </div>

        {/* Center Stage: Sneaker & Matte-Black Bag Drop-In Sequence */}
        <div className="relative flex-1 flex items-center justify-center my-4">
          <div
            ref={heroShoeRef}
            data-testid="detail-hero-shoe"
            className="relative z-10 w-full max-w-[600px] aspect-[1400/680] flex items-center justify-center no-select-drag"
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full bg-black/[0.15] blur-[14px] pointer-events-none"
            />
            <img
              src={sneaker.image}
              alt={`${sneaker.name} side profile`}
              draggable={false}
              onError={(e) => {
                e.currentTarget.src = sneaker.fallbackSvg;
              }}
              className="relative z-10 w-full h-full object-contain no-select-drag drop-shadow-[0_22px_28px_rgba(0,0,0,0.16)]"
            />
          </div>

          <BagDropAnimation
            sneaker={sneaker}
            isActive={isAnimatingAdd}
            onCatch={handleCatch}
            onComplete={handleDropComplete}
          />
        </div>

        {/* Bottom-left: 6-Sneaker Thumbnail Switcher */}
        <div
          aria-label="Switch sneaker silhouette"
          className="relative z-30 grid grid-cols-3 sm:grid-cols-6 gap-2 max-w-[640px]"
        >
          {SNEAKERS.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!isAnimatingAdd) setActiveIndex(idx);
                }}
                data-testid={`detail-thumb-${item.id}`}
                aria-label={`Select ${item.name}`}
                aria-current={isCurrent ? 'true' : undefined}
                className={`group rounded-xl p-2 bg-white/85 border transition-all text-left cursor-pointer ${
                  isCurrent
                    ? 'border-[#111111] shadow-sm bg-white'
                    : 'border-black/[0.08] hover:border-black/30 opacity-75 hover:opacity-100'
                }`}
              >
                <div className="aspect-[16/9] flex items-center justify-center">
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = item.fallbackSvg;
                    }}
                    className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-[#737373]">
                  <span>{item.id}</span>
                  <span className="truncate ml-1 text-[#111111] font-medium">
                    {item.name.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 40% Panel */}
      <aside
        ref={panelRef}
        className="w-full lg:w-[40%] bg-white border-t lg:border-t-0 lg:border-l border-black/[0.07] px-6 sm:px-10 lg:px-12 pb-6 sm:pb-10 lg:pb-12 pt-8 lg:pt-24 flex flex-col justify-between lg:overflow-y-auto"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#737373]">
              {sneaker.sku} · EDITION {sneaker.id}
            </span>
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: sneaker.accentHex }}
              aria-hidden="true"
            />
          </div>

          <h1 className="font-display font-bold text-[32px] sm:text-[38px] tracking-[-0.03em] leading-[1.06] text-[#111111] mt-3">
            {sneaker.name}
          </h1>

          <p className="font-mono text-[12px] text-[#737373] mt-1">
            {sneaker.colorway}
          </p>

          <div
            data-testid="detail-inr-price"
            className="mt-4 font-mono text-[24px] font-semibold tracking-tight tabular-nums text-[#111111]"
          >
            {formatINR(sneaker.price)}
          </div>

          <p className="mt-4 text-[13.5px] leading-[1.6] text-[#555555]">
            {sneaker.description}
          </p>

          {/* Interactive UK Size Grid (6–11) */}
          <div className="mt-7">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
                Select Size (UK)
              </span>
              <span className="font-mono text-[11px] font-medium text-[#111111]">
                {selectedSize} selected
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="UK Shoe Size">
              {sneaker.sizes.map((size) => {
                const isSelected = size === selectedSize;
                const slug = size.toLowerCase().replace(/\s+/g, '-');
                return (
                  <button
                    key={size}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`uk-size-${slug}`}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 rounded-xl font-mono text-[13px] font-medium border transition-all cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                        : 'bg-[#f8f8f8] text-[#111111] border-black/[0.08] hover:border-black/35 hover:bg-white'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Craftsmanship Specs */}
          <div className="mt-7 pt-5 border-t border-black/[0.07] space-y-2 text-[12px]">
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#737373]">ORIGIN</span>
              <span className="text-right text-[#111111]">{sneaker.specs.origin}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#737373]">UPPER</span>
              <span className="text-right text-[#111111]">{sneaker.specs.upper}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#737373]">MIDSOLE</span>
              <span className="text-right text-[#111111]">{sneaker.specs.midsole}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="font-mono text-[#737373]">OUTSOLE</span>
              <span className="text-right text-[#111111]">{sneaker.specs.outsole}</span>
            </div>
          </div>
        </div>

        {/* Solid Black Add to Bag Pill Button */}
        <div className="mt-8 pt-4">
          <button
            type="button"
            disabled={isAnimatingAdd}
            onClick={handleAddToBag}
            data-testid="detail-add-to-bag-btn"
            className={`w-full rounded-full py-4 px-7 text-[14px] font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] ${
              addedFeedback
                ? 'bg-[#166534] text-white shadow-md'
                : 'bg-[#111111] hover:bg-[#242424] text-white shadow-[0_12px_28px_rgba(17,17,17,0.18)]'
            }`}
          >
            {addedFeedback ? (
              <>
                <span>Added</span>
                <Check className="w-4 h-4" strokeWidth={2.3} />
              </>
            ) : (
              <span>Add to Bag · {selectedSize}</span>
            )}
          </button>
        </div>
      </aside>
    </section>
  );
}
