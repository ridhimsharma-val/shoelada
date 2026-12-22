import gsap from 'gsap';
import { ArrowLeft, Check } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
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
  const [exitingIndex, setExitingIndex] = useState<number | null>(null);

  const heroShoeRef = useRef<HTMLDivElement>(null);
  const exitingShoeRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const firstMountRef = useRef(true);
  const prevIndexRef = useRef(activeIndex);
  const feedbackTimerRef = useRef<number | null>(null);

  const sneaker = SNEAKERS[activeIndex];
  const exitingSneaker = exitingIndex !== null ? SNEAKERS[exitingIndex] : null;

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    if (!heroShoeRef.current) return;

    if (firstMountRef.current) {
      firstMountRef.current = false;
      prevIndexRef.current = activeIndex;

      gsap.fromTo(
        heroShoeRef.current,
        { x: 140, scale: 0.94, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );

      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { x: 36, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      return;
    }

    const previous = prevIndexRef.current;
    if (previous !== activeIndex) {
      setExitingIndex(previous);
      prevIndexRef.current = activeIndex;

      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
        feedbackTimerRef.current = null;
      }
      setAddedFeedback(false);

      gsap.fromTo(
        heroShoeRef.current,
        { x: 28, scale: 0.96, opacity: 0 },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: 0.45,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }
  }, [activeIndex]);

  useLayoutEffect(() => {
    if (exitingIndex === null || !exitingShoeRef.current) return;

    const tween = gsap.fromTo(
      exitingShoeRef.current,
      { x: 0, scale: 1, opacity: 1 },
      {
        x: -24,
        scale: 0.95,
        opacity: 0,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: 'auto',
        onComplete: () => {
          setExitingIndex(null);
        },
      }
    );

    return () => {
      tween.kill();
    };
  }, [exitingIndex]);

  const handleAddToBag = () => {
    if (isAnimatingAdd) return;
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
      feedbackTimerRef.current = null;
    }
    setAnimatingAdd(true);
    setAddedFeedback(true);

    if (heroShoeRef.current) {
      gsap.set(heroShoeRef.current, { opacity: 0 });
    }
  };

  const handleCatch = useCallback(() => {
    addToBag(sneaker, selectedSize);
  }, [addToBag, sneaker, selectedSize]);

  const handleRevealHero = useCallback(() => {
    if (heroShoeRef.current) {
      gsap.fromTo(
        heroShoeRef.current,
        { opacity: 0, scale: 0.92 },
        { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out', overwrite: 'auto' }
      );
    }
  }, []);

  const handleDropComplete = useCallback(() => {
    setAnimatingAdd(false);
    feedbackTimerRef.current = window.setTimeout(() => {
      setAddedFeedback(false);
      feedbackTimerRef.current = null;
    }, 650);
  }, [setAnimatingAdd]);

  return (
    <section
      aria-label={`${sneaker.name} product detail view`}
      data-testid="split-detail-view"
      className="h-full w-full grid grid-cols-1 lg:grid-cols-12 grid-rows-[max-content_max-content] lg:grid-rows-1 bg-[#f2f2f2] overflow-y-auto lg:overflow-hidden"
    >
      {/* Left Stage (lg:col-span-7) */}
      <div className="lg:col-span-7 relative flex flex-col justify-between px-5 sm:px-8 lg:px-14 pt-20 sm:pt-24 pb-5 sm:pb-8 min-h-[380px] sm:min-h-[460px] lg:min-h-0 lg:h-full lg:overflow-hidden">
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

        {/* Center Stage: Sneaker Crossfade & Matte-Black Bag Drop-In Sequence */}
        <div
          className={`relative flex-1 flex items-center justify-center my-4 min-h-[250px] sm:min-h-[260px] ${
            isAnimatingAdd ? 'z-[35]' : 'z-10'
          }`}
        >
          {exitingSneaker && (
            <div
              ref={exitingShoeRef}
              aria-hidden="true"
              className="absolute inset-0 m-auto z-[5] w-full max-w-[600px] aspect-[1400/680] flex items-center justify-center pointer-events-none no-select-drag"
            >
              <div className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full bg-black/[0.14] blur-[14px] pointer-events-none" />
              <img
                src={exitingSneaker.image}
                alt=""
                draggable={false}
                onError={(e) => {
                  e.currentTarget.src = exitingSneaker.fallbackSvg;
                }}
                className="relative z-10 w-full h-full object-contain no-select-drag drop-shadow-[0_22px_28px_rgba(0,0,0,0.16)]"
              />
            </div>
          )}

          <div
            ref={heroShoeRef}
            data-testid="detail-hero-shoe"
            className="relative z-10 w-full max-w-[600px] aspect-[1400/680] flex items-center justify-center no-select-drag"
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[24px] rounded-full bg-black/[0.18] blur-[16px] pointer-events-none"
            />
            <img
              src={sneaker.image}
              alt={`${sneaker.name} side profile`}
              draggable={false}
              onError={(e) => {
                e.currentTarget.src = sneaker.fallbackSvg;
              }}
              className="relative z-10 w-full h-full object-contain no-select-drag drop-shadow-[0_24px_30px_rgba(0,0,0,0.16)]"
            />
          </div>

          <BagDropAnimation
            sneaker={sneaker}
            isActive={isAnimatingAdd}
            onCatch={handleCatch}
            onRevealHero={handleRevealHero}
            onComplete={handleDropComplete}
          />
        </div>

        {/* Bottom-left: Horizontal 6-Sneaker Thumbnail Strip */}
        <div
          aria-label="Switch sneaker silhouette"
          className="relative z-30 grid grid-cols-6 gap-1.5 sm:gap-2.5 w-full max-w-[640px]"
        >
          {SNEAKERS.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (!isAnimatingAdd && idx !== activeIndex) {
                    setActiveIndex(idx);
                  }
                }}
                data-testid={`detail-thumb-${item.id}`}
                aria-label={`Select ${item.name}`}
                aria-current={isCurrent ? 'true' : undefined}
                className={`group rounded-lg sm:rounded-xl px-1.5 py-2 sm:p-2 border-x border-t border-black/[0.08] border-b-2 transition-all text-left cursor-pointer ${
                  isCurrent
                    ? 'bg-white border-b-[#111111] shadow-sm opacity-100'
                    : 'bg-white/75 border-b-transparent hover:border-x-black/25 hover:border-t-black/25 hover:border-b-black/40 opacity-65 hover:opacity-100'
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
                  <span className="hidden sm:inline truncate ml-1 text-[#111111] font-medium">
                    {item.name.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Info Panel (lg:col-span-5) */}
      <aside
        ref={panelRef}
        className="lg:col-span-5 bg-[#f2f2f2] border-t lg:border-t-0 lg:border-l border-black/[0.08] px-6 sm:px-10 lg:px-12 pb-8 sm:pb-10 lg:pb-10 pt-7 sm:pt-8 lg:pt-24 flex flex-col justify-between lg:h-full lg:overflow-y-auto"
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

          {/* Interactive 3×2 UK Size Selector */}
          <div className="mt-7">
            <div className="flex items-center justify-between mb-2.5">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
                Select Size
              </span>
              <span className="font-mono text-[11px] font-medium text-[#111111]">
                {selectedSize}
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
                        : 'bg-white/75 text-[#111111] border-[#d4d4d4] hover:border-[#737373] hover:bg-white'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Craftsmanship Specs */}
          <div className="mt-7 pt-5 border-t border-black/[0.08] space-y-2 text-[12px]">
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

        {/* Full-Width Solid Black Add to Bag Pill Button */}
        <div className="mt-8 pt-4">
          <button
            type="button"
            disabled={isAnimatingAdd}
            onClick={handleAddToBag}
            data-testid="detail-add-to-bag-btn"
            className="w-full rounded-full py-4 px-7 text-[14px] font-medium tracking-[-0.01em] bg-[#111111] hover:bg-[#242424] text-white shadow-[0_12px_28px_rgba(17,17,17,0.18)] inline-flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98] disabled:cursor-wait"
          >
            {addedFeedback ? (
              <>
                <span>Added</span>
                <Check className="w-4 h-4" strokeWidth={2.3} />
              </>
            ) : (
              <span>Add to Bag</span>
            )}
          </button>
        </div>
      </aside>
    </section>
  );
}
