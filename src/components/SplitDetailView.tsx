import gsap from 'gsap';
import { ArrowLeft, Check } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatINR, SNEAKERS, UK_SIZES } from '../data/sneakers';
import { useStore } from '../store/useStore';

export function SplitDetailView() {
  const activeIndex = useStore((s) => s.activeIndex);
  const selectedUkSize = useStore((s) => s.selectedUkSize);
  const isDropAnimating = useStore((s) => s.isDropAnimating);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const backToCollection = useStore((s) => s.backToCollection);
  const setSelectedUkSize = useStore((s) => s.setSelectedUkSize);
  const addToBag = useStore((s) => s.addToBag);
  const setIsDropAnimating = useStore((s) => s.setIsDropAnimating);

  const [addedFeedback, setAddedFeedback] = useState(false);

  const stageAreaRef = useRef<HTMLDivElement>(null);
  const heroShoeRef = useRef<HTMLDivElement>(null);
  const dropShoeRef = useRef<HTMLDivElement>(null);
  const bagWrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const firstMountRef = useRef(true);

  const sneaker = SNEAKERS[activeIndex];

  // Clean up any active drop timeline on unmount
  useEffect(() => {
    return () => {
      tlRef.current?.kill();
      setIsDropAnimating(false);
    };
  }, [setIsDropAnimating]);

  // Glide shoe cleanly into the left 60% viewport when opening detail view or switching thumbnails
  useLayoutEffect(() => {
    if (!heroShoeRef.current) return;

    if (firstMountRef.current) {
      firstMountRef.current = false;
      gsap.fromTo(
        heroShoeRef.current,
        { x: 140, scale: 0.94, opacity: 0 },
        { x: 0, scale: 1, opacity: 1, duration: 0.65, ease: 'power3.out', overwrite: 'auto' }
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

  const handleAddToBagWithDrop = () => {
    if (isDropAnimating) return;
    setIsDropAnimating(true);
    setAddedFeedback(true);

    tlRef.current?.kill();

    const tl = gsap.timeline({
      onComplete: () => {
        setIsDropAnimating(false);
        window.setTimeout(() => setAddedFeedback(false), 600);
      },
    });
    tlRef.current = tl;

    // 1. Hide resting hero shoe cleanly while drop clone flies into the matte-black bag
    if (heroShoeRef.current) {
      tl.to(
        heroShoeRef.current,
        {
          opacity: 0,
          scale: 0.95,
          duration: 0.16,
          ease: 'power2.out',
        },
        0
      );
    }

    // 2. Pop up the sleek matte-black SHOELADA shopping bag on the left stage
    if (bagWrapRef.current) {
      tl.fromTo(
        bagWrapRef.current,
        { y: 120, scale: 0.72, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.65)' },
        0
      );
    }

    // 3. Shrink and drop the active sneaker straight inside the bag mouth
    if (dropShoeRef.current) {
      tl.fromTo(
        dropShoeRef.current,
        {
          x: 0,
          y: -90,
          scale: 1.05,
          rotation: 0,
          opacity: 1,
        },
        {
          x: 0,
          y: -8,
          scale: 0.48,
          rotation: -10,
          opacity: 1,
          duration: 0.34,
          ease: 'power2.out',
        },
        0.12
      ).to(
        dropShoeRef.current,
        {
          x: 0,
          y: 108,
          scale: 0.26,
          rotation: -16,
          opacity: 0,
          duration: 0.24,
          ease: 'power2.in',
        },
        0.46
      );
    }

    // 4. Tactile catch bounce on the matte-black bag + live navbar badge increment
    if (bagWrapRef.current) {
      tl.call(
        () => {
          addToBag(sneaker, selectedUkSize);
        },
        undefined,
        0.66
      )
        .to(
          bagWrapRef.current,
          {
            scaleY: 0.87,
            scaleX: 1.07,
            y: 12,
            duration: 0.12,
            ease: 'power2.out',
            transformOrigin: '50% 85%',
          },
          0.66
        )
        .to(
          bagWrapRef.current,
          {
            scaleY: 1.04,
            scaleX: 0.97,
            y: -4,
            duration: 0.15,
            ease: 'power2.out',
          },
          0.78
        )
        .to(
          bagWrapRef.current,
          {
            scaleY: 1,
            scaleX: 1,
            y: 0,
            duration: 0.28,
            ease: 'elastic.out(1, 0.55)',
          },
          0.93
        );
    }

    // 5. Tuck bag away cleanly and restore the showcase sneaker on the left stage
    if (bagWrapRef.current) {
      tl.to(
        bagWrapRef.current,
        {
          y: 60,
          scale: 0.86,
          opacity: 0,
          duration: 0.28,
          ease: 'power2.in',
        },
        1.25
      );
    }

    if (heroShoeRef.current) {
      tl.fromTo(
        heroShoeRef.current,
        { opacity: 0, scale: 0.94, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' },
        1.35
      );
    }
  };

  return (
    <section
      aria-label={`${sneaker.modelName} product detail view`}
      data-testid="split-detail-view"
      className="flex-1 w-full flex flex-col lg:flex-row min-h-0"
    >
      {/* Left 60% Stage */}
      <div
        ref={stageAreaRef}
        className="w-full lg:w-[60%] relative flex flex-col justify-between px-5 sm:px-10 lg:px-14 py-4 sm:py-6 min-h-[380px] sm:min-h-[460px] overflow-hidden"
      >
        {/* Top-left: Back to Collection trigger */}
        <div className="relative z-30 flex items-center justify-between">
          <button
            type="button"
            onClick={backToCollection}
            data-testid="back-to-collection-btn"
            className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-xs border border-black/[0.08] hover:border-black/30 px-4 py-2 text-[12.5px] font-medium text-[#111111] transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Back to Collection</span>
          </button>

          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#737373]">
            {sneaker.indexLabel} / 06 · {sneaker.sku}
          </span>
        </div>

        {/* Center Left Stage: Active Sneaker + Matte-Black SHOELADA Drop-In Bag */}
        <div className="relative flex-1 flex items-center justify-center my-4">
          {/* Resting Hero Sneaker */}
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
              alt={`${sneaker.modelName} side profile`}
              draggable={false}
              onError={(e) => {
                e.currentTarget.src = sneaker.fallbackSvg;
              }}
              className="relative z-10 w-full h-full object-contain no-select-drag drop-shadow-[0_22px_28px_rgba(0,0,0,0.16)]"
            />
          </div>

          {/* Branded Matte-Black Bag Drop-In Layer (masked pocket so shoe lands inside) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
          >
            <div
              ref={bagWrapRef}
              data-testid="shoelada-drop-bag"
              className="relative w-[220px] sm:w-[250px] h-[250px] sm:h-[280px] opacity-0"
            >
              {/* Back handles & open charcoal bag mouth (z-10) */}
              <div className="absolute bottom-[174px] sm:bottom-[194px] left-1/2 -translate-x-1/2 z-10 w-[186px] sm:w-[210px] flex flex-col items-center">
                <svg
                  width="110"
                  height="46"
                  viewBox="0 0 110 46"
                  fill="none"
                  className="-mb-3"
                >
                  <path
                    d="M24 46 C24 12, 86 12, 86 46"
                    stroke="#141414"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M28 46 C28 17, 82 17, 82 46"
                    stroke="#2a2a2a"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="w-full h-[20px] rounded-t-sm bg-[#090909] border-x border-t border-white/15 shadow-inner" />
              </div>

              {/* Dropping Sneaker Clone (z-20, dives from above handles straight into mouth) */}
              <div
                ref={dropShoeRef}
                data-testid="dropping-sneaker-clone"
                className="absolute bottom-[172px] sm:bottom-[192px] left-1/2 -translate-x-1/2 z-20 w-[260px] sm:w-[300px] aspect-[1400/680] opacity-0 pointer-events-none"
              >
                <img
                  src={sneaker.image}
                  alt=""
                  className="w-full h-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.22)]"
                />
              </div>

              {/* Front Matte-Black SHOELADA Bag Wall (z-30, catches & masks sneaker inside) */}
              <div className="absolute bottom-[14px] left-1/2 -translate-x-1/2 z-30 w-[186px] sm:w-[210px] h-[162px] sm:h-[182px] rounded-b-xl rounded-t-[3px] bg-gradient-to-b from-[#1a1a1a] via-[#141414] to-[#0d0d0d] border border-white/[0.09] shadow-[0_28px_46px_rgba(0,0,0,0.34)] flex flex-col items-center justify-between py-4 px-5 overflow-hidden">
                <div className="w-full flex items-center justify-center gap-12">
                  <span className="w-2 h-2 rounded-full bg-[#090909] ring-1 ring-white/15" />
                  <span className="w-2 h-2 rounded-full bg-[#090909] ring-1 ring-white/15" />
                </div>

                <div className="flex flex-col items-center">
                  <span className="font-display font-extrabold uppercase tracking-[0.26em] pl-[0.26em] text-[13px] sm:text-[14px] text-white">
                    SHOELADA
                  </span>
                  <span className="mt-1.5 w-6 h-[1px] bg-white/30" />
                </div>

                <span className="font-mono text-[8.5px] uppercase tracking-[0.22em] text-white/40">
                  STUDIO ARCHIVE
                </span>
              </div>

              {/* Bag floor contact shadow */}
              <div className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-[165px] h-[14px] rounded-full bg-black/30 blur-[10px]" />
            </div>
          </div>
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
                  if (!isDropAnimating) setActiveIndex(idx);
                }}
                data-testid={`detail-thumb-${item.id}`}
                aria-label={`Select ${item.modelName}`}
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
                    alt={item.modelName}
                    onError={(e) => {
                      e.currentTarget.src = item.fallbackSvg;
                    }}
                    className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
                  />
                </div>
                <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-[#737373]">
                  <span>{item.indexLabel}</span>
                  <span className="truncate ml-1 text-[#111111] font-medium">
                    {item.modelName.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 40% Product Details & Size Panel */}
      <aside
        ref={panelRef}
        className="w-full lg:w-[40%] bg-white border-t lg:border-t-0 lg:border-l border-black/[0.07] p-6 sm:p-10 lg:p-12 flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#737373]">
              {sneaker.sku} · EDITION {sneaker.indexLabel}
            </span>
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/15"
              style={{ backgroundColor: sneaker.accentHex }}
              aria-hidden="true"
            />
          </div>

          <h1 className="font-display font-bold text-[32px] sm:text-[38px] tracking-[-0.03em] leading-[1.06] text-[#111111] mt-3">
            {sneaker.modelName}
          </h1>

          <p className="font-mono text-[12px] text-[#737373] mt-1">
            {sneaker.colorway}
          </p>

          <div
            data-testid="detail-inr-price"
            className="mt-4 font-mono text-[24px] font-semibold tracking-tight tabular-nums text-[#111111]"
          >
            {formatINR(sneaker.priceInr)}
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
                UK {selectedUkSize} selected
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="UK Shoe Size">
              {UK_SIZES.map((uk) => {
                const isSelected = uk === selectedUkSize;
                return (
                  <button
                    key={uk}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`uk-size-${uk}`}
                    onClick={() => setSelectedUkSize(uk)}
                    className={`py-3 rounded-xl font-mono text-[13px] font-medium border transition-all cursor-pointer active:scale-[0.97] ${
                      isSelected
                        ? 'bg-[#111111] text-white border-[#111111] shadow-sm'
                        : 'bg-[#f8f8f8] text-[#111111] border-black/[0.08] hover:border-black/35 hover:bg-white'
                    }`}
                  >
                    UK {uk}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Craftsmanship Spec Table */}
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

        {/* Solid Black Add to Bag Pill Button -> morphs to Added ✓ */}
        <div className="mt-8 pt-4">
          <button
            type="button"
            disabled={isDropAnimating}
            onClick={handleAddToBagWithDrop}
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
              <span>Add to Bag · UK {selectedUkSize}</span>
            )}
          </button>
        </div>
      </aside>
    </section>
  );
}
