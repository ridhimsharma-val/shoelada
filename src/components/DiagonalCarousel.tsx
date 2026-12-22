import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatINR, SNEAKERS } from '../data/sneakers';
import { useStore } from '../store/useStore';

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let d = index - activeIndex;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

export function DiagonalCarousel() {
  const activeIndex = useStore((s) => s.activeIndex);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const nextSneaker = useStore((s) => s.nextSneaker);
  const prevSneaker = useStore((s) => s.prevSneaker);
  const openDetail = useStore((s) => s.openDetail);

  const stageRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const editorialRef = useRef<HTMLDivElement>(null);
  const indexWatermarkRef = useRef<HTMLSpanElement>(null);
  const prevOffsetsRef = useRef<Record<number, number>>({});
  const hasMountedRef = useRef(false);
  const wheelLockRef = useRef(0);

  const [stageDims, setStageDims] = useState({ width: 1200, height: 720 });

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateDims = () => {
      setStageDims({
        width: el.clientWidth || window.innerWidth,
        height: el.clientHeight || window.innerHeight,
      });
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const getCoordsForOffset = useCallback(
    (d: number) => {
      const isCompact = stageDims.width < 768;
      const isTablet = stageDims.width >= 768 && stageDims.width < 1120;

      // Center active shoe rests cleanly in studio center; on compact screens shifts slightly higher
      // so the editorial block sits comfortably beneath without crowding.
      const baseX = isCompact ? 0 : isTablet ? 34 : 52;
      const baseY = isCompact ? -68 : -8;

      const stepX = isCompact
        ? Math.max(150, stageDims.width * 0.42)
        : isTablet
          ? 245
          : Math.min(340, stageDims.width * 0.245);
      const stepY = isCompact
        ? 82
        : isTablet
          ? 122
          : Math.min(162, stageDims.height * 0.22);

      if (d === 0) {
        return {
          x: baseX,
          y: baseY,
          scale: 1,
          opacity: 1,
          blur: 0,
          zIndex: 30,
        };
      }

      if (d === 1) {
        return {
          x: baseX + stepX,
          y: baseY - stepY,
          scale: isCompact ? 0.5 : 0.56,
          opacity: 0.58,
          blur: 0.5,
          zIndex: 20,
        };
      }

      if (d === 2) {
        return {
          x: baseX + stepX * 1.72,
          y: baseY - stepY * 1.72,
          scale: isCompact ? 0.3 : 0.34,
          opacity: 0.24,
          blur: 1.5,
          zIndex: 10,
        };
      }

      if (d === -1) {
        return {
          x: baseX - stepX * 0.92,
          y: baseY + stepY * 0.95,
          scale: isCompact ? 0.5 : 0.58,
          opacity: 0.48,
          blur: 0.5,
          zIndex: 20,
        };
      }

      if (d === -2) {
        return {
          x: baseX - stepX * 1.56,
          y: baseY + stepY * 1.62,
          scale: isCompact ? 0.28 : 0.32,
          opacity: 0.14,
          blur: 2,
          zIndex: 10,
        };
      }

      // d === 3 (far wrap node off upper-right)
      return {
        x: baseX + stepX * 2.28,
        y: baseY - stepY * 2.28,
        scale: 0.22,
        opacity: 0,
        blur: 3,
        zIndex: 5,
      };
    },
    [stageDims]
  );

  // Position and GSAP-animate all 6 shoes along the bottom-left -> center -> upper-right diagonal line
  useLayoutEffect(() => {
    SNEAKERS.forEach((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return;

      const d = getCircularOffset(idx, activeIndex, SNEAKERS.length);
      const prevD = prevOffsetsRef.current[idx];
      prevOffsetsRef.current[idx] = d;

      const target = getCoordsForOffset(d);
      el.style.zIndex = String(target.zIndex);

      if (!hasMountedRef.current) {
        gsap.set(el, {
          x: target.x,
          y: target.y,
          scale: target.scale,
          opacity: target.opacity,
          filter: `blur(${target.blur}px)`,
        });
        return;
      }

      // Teleport across the invisible back wrap (e.g. -2 <-> +3) so shoes never cut across the hero
      if (prevD !== undefined && Math.abs(d - prevD) > 2) {
        const entryD = d > 0 ? 3 : -2;
        const entry = getCoordsForOffset(entryD);
        gsap.set(el, {
          x: entry.x,
          y: entry.y,
          scale: entry.scale,
          opacity: 0,
          filter: `blur(${entry.blur}px)`,
        });
      }

      gsap.to(el, {
        x: target.x,
        y: target.y,
        scale: target.scale,
        opacity: target.opacity,
        filter: `blur(${target.blur}px)`,
        duration: 0.72,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });

    if (hasMountedRef.current) {
      if (editorialRef.current) {
        gsap.fromTo(
          editorialRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      if (indexWatermarkRef.current) {
        gsap.fromTo(
          indexWatermarkRef.current,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    }

    hasMountedRef.current = true;
  }, [activeIndex, getCoordsForOffset]);

  // Pointer drag / swipe along diagonal or horizontal axis
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement)?.closest('button, a')) {
      // Allow sneaker item buttons to handle click if not dragged, while still tracking drags
      if (!(e.target as HTMLElement)?.closest('[data-carousel-shoe="true"]')) {
        return;
      }
    }

    const startX = e.clientX;
    const startY = e.clientY;
    let moved = 0;

    const onMove = (ev: PointerEvent) => {
      moved = Math.max(moved, Math.hypot(ev.clientX - startX, ev.clientY - startY));
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      if (moved < 36) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      // Moving left or down advances along bottom-left <- center <- upper-right
      const score = dx - dy * 0.65;
      if (score < -36) {
        nextSneaker();
      } else if (score > 36) {
        prevSneaker();
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 22) return;
    const now = performance.now();
    if (now - wheelLockRef.current < 420) return;
    wheelLockRef.current = now;
    if (delta > 0) nextSneaker();
    else prevSneaker();
  };

  const activeSneaker = SNEAKERS[activeIndex];

  return (
    <section
      ref={stageRef}
      aria-label="Diagonal 3D Sneaker Showcase"
      onPointerDown={handlePointerDown}
      onWheel={handleWheel}
      className="relative flex-1 w-full overflow-hidden flex items-center justify-center select-none"
    >
      {/* Subtle architectural diagonal perspective hairline (bottom-left -> upper-right) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <line
          x1="120"
          y1="780"
          x2="1380"
          y2="40"
          stroke="#111111"
          strokeOpacity="0.045"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* 6 Sneakers positioned along the diagonal 3D-depth trajectory */}
      <div className="relative w-full h-full flex items-center justify-center">
        {SNEAKERS.map((shoe, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={shoe.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              data-carousel-shoe="true"
              data-active={isActive ? 'true' : 'false'}
              aria-label={
                isActive
                  ? `View details for ${shoe.modelName}`
                  : `Focus ${shoe.modelName}`
              }
              onClick={() => {
                if (isActive) {
                  openDetail(idx);
                } else {
                  setActiveIndex(idx);
                }
              }}
              className={`absolute w-[64vw] max-w-[540px] sm:w-[46vw] sm:max-w-[580px] lg:w-[42vw] lg:max-w-[620px] aspect-[1400/680] flex items-center justify-center focus:outline-none ${
                isActive ? 'cursor-pointer' : 'cursor-pointer'
              }`}
            >
              {/* Soft elliptical studio floor shadow (strongest under active hero shoe) */}
              <div
                aria-hidden="true"
                className={`absolute left-1/2 -translate-x-1/2 bottom-[6%] w-[78%] h-[22px] rounded-full pointer-events-none transition-opacity duration-500 ${
                  isActive
                    ? 'bg-black/[0.17] blur-[14px] opacity-100'
                    : 'bg-black/[0.08] blur-[10px] opacity-60'
                }`}
              />

              <img
                src={shoe.image}
                alt={`${shoe.modelName} — ${shoe.colorway}`}
                draggable={false}
                onError={(e) => {
                  e.currentTarget.src = shoe.fallbackSvg;
                }}
                className={`relative z-10 w-full h-full object-contain no-select-drag transition-transform duration-300 ${
                  isActive
                    ? 'drop-shadow-[0_24px_30px_rgba(0,0,0,0.16)] hover:scale-[1.02]'
                    : 'drop-shadow-[0_12px_18px_rgba(0,0,0,0.08)]'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Floating Left Editorial Block */}
      <div
        ref={editorialRef}
        data-testid="editorial-block"
        className="absolute z-30 left-5 sm:left-10 lg:left-14 bottom-6 sm:bottom-auto sm:top-[18%] lg:top-[20%] max-w-[260px] sm:max-w-[310px]"
      >
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#6b6b6b] mb-2">
          <span>{activeSneaker.indexLabel} / 06</span>
          <span>·</span>
          <span>{activeSneaker.sku}</span>
        </div>

        <h1 className="font-display font-bold text-[30px] sm:text-[40px] lg:text-[44px] tracking-[-0.03em] leading-[1.02] text-[#111111]">
          {activeSneaker.modelName}
        </h1>

        <p className="mt-2.5 text-[12px] sm:text-[13.5px] leading-[1.45] sm:leading-[1.5] text-[#555555] line-clamp-3">
          {activeSneaker.description}
        </p>

        <div className="mt-4 flex items-center gap-4">
          <span
            data-testid="carousel-inr-price"
            className="font-mono text-[18px] sm:text-[20px] font-semibold tracking-tight tabular-nums text-[#111111]"
          >
            {formatINR(activeSneaker.priceInr)}
          </span>

          <button
            type="button"
            onClick={() => openDetail(activeIndex)}
            data-testid="view-details-btn"
            className="rounded-full border border-[#111111]/35 hover:border-[#111111] hover:bg-[#111111] hover:text-white px-5 py-2 text-[12px] sm:text-[12.5px] font-medium tracking-[-0.01em] text-[#111111] transition-all cursor-pointer active:scale-[0.97]"
          >
            View Details
          </button>
        </div>
      </div>

      {/* Right Index Watermark (01–06) */}
      <div
        aria-hidden="true"
        className="absolute z-10 right-5 sm:right-10 lg:right-14 bottom-24 sm:bottom-8 pointer-events-none select-none overflow-hidden"
      >
        <span
          ref={indexWatermarkRef}
          data-testid="right-index-watermark"
          className="block font-display font-black text-[76px] sm:text-[144px] lg:text-[184px] tracking-[-0.06em] leading-[0.82] text-[#111111]/[0.065]"
        >
          {activeSneaker.indexLabel}
        </span>
      </div>

      {/* Subtle Bottom-Center Navigation Controls */}
      <div className="absolute z-30 bottom-6 sm:bottom-8 right-5 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 flex items-center gap-2 rounded-full bg-white/80 backdrop-blur-md border border-black/[0.08] px-1.5 py-1 shadow-xs">
        <button
          type="button"
          onClick={prevSneaker}
          aria-label="Previous sneaker"
          data-testid="carousel-prev-btn"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111] hover:bg-black/[0.06] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>

        <span
          data-testid="carousel-pager"
          className="px-2 font-mono text-[11px] font-medium tracking-[0.06em] text-[#111111] tabular-nums"
        >
          {activeSneaker.indexLabel} / 06
        </span>

        <button
          type="button"
          onClick={nextSneaker}
          aria-label="Next sneaker"
          data-testid="carousel-next-btn"
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#111111] hover:bg-black/[0.06] transition-colors cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
