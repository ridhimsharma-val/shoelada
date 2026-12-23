import gsap from 'gsap';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatINR, SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  let d = index - activeIndex;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

export function CarouselView() {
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

  const [stageWidth, setStageWidth] = useState(1440);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateWidth = () => {
      setStageWidth(el.clientWidth || window.innerWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const getCoordsForOffset = useCallback(
    (d: number) => {
      // Exact Phase 2 coordinates at desktop width, smoothly scaled on smaller viewports
      const scaleFactor = stageWidth < 1200 ? Math.max(0.46, stageWidth / 1200) : 1;
      const isCompact = stageWidth < 640;
      const baseY = isCompact ? -56 : 0;

      if (d === 0) {
        return {
          x: 0,
          y: baseY,
          scale: isCompact ? 0.96 : 1.05,
          opacity: 1,
          zIndex: 30,
        };
      }
      if (d === -1) {
        return {
          x: -360 * scaleFactor,
          y: baseY + 110 * scaleFactor,
          scale: 0.72,
          opacity: 0.45,
          zIndex: 20,
        };
      }
      if (d === 1) {
        return {
          x: 340 * scaleFactor,
          y: baseY - 90 * scaleFactor,
          scale: 0.68,
          opacity: 0.55,
          zIndex: 20,
        };
      }
      if (d === 2) {
        return {
          x: 560 * scaleFactor,
          y: baseY - 160 * scaleFactor,
          scale: 0.45,
          opacity: 0.25,
          zIndex: 10,
        };
      }
      if (d === -2) {
        return {
          x: -560 * scaleFactor,
          y: baseY + 175 * scaleFactor,
          scale: 0.45,
          opacity: 0,
          zIndex: 10,
        };
      }
      // d === 3 (far wrap node off top-right)
      return {
        x: 740 * scaleFactor,
        y: baseY - 220 * scaleFactor,
        scale: 0.3,
        opacity: 0,
        zIndex: 5,
      };
    },
    [stageWidth]
  );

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
        });
        return;
      }

      if (prevD !== undefined && Math.abs(d - prevD) > 2) {
        const entry = getCoordsForOffset(d > 0 ? 3 : -2);
        gsap.set(el, {
          x: entry.x,
          y: entry.y,
          scale: entry.scale,
          opacity: 0,
        });
      }

      gsap.to(el, {
        x: target.x,
        y: target.y,
        scale: target.scale,
        opacity: target.opacity,
        duration: 0.65,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });

    if (hasMountedRef.current) {
      if (editorialRef.current) {
        gsap.fromTo(
          editorialRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }
        );
      }
      if (indexWatermarkRef.current) {
        gsap.fromTo(
          indexWatermarkRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }
        );
      }
    }

    hasMountedRef.current = true;
  }, [activeIndex, getCoordsForOffset]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (
      (e.target as HTMLElement)?.closest('button, a') &&
      !(e.target as HTMLElement)?.closest('[data-carousel-shoe="true"]')
    ) {
      return;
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
      const score = dx - dy * 0.65;
      if (score < -36) nextSneaker();
      else if (score > 36) prevSneaker();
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
      className="relative min-h-screen h-screen w-full overflow-hidden flex items-center justify-center select-none bg-[var(--bg-canvas)] theme-transition"
    >
      {/* Dynamic shoe-matched radial studio spotlight behind active sneaker */}
      <div
        aria-hidden="true"
        data-testid="carousel-stage-glow"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, var(--stage-glow) 0%, transparent 65%)',
          transition: '--stage-glow 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="pointer-events-none absolute inset-0"
      />

      {/* Subtle diagonal perspective hairline */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 800"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <line
          x1="80"
          y1="760"
          x2="1380"
          y2="60"
          stroke="#111111"
          strokeOpacity="0.045"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Diagonal 3D-Depth Sneaker Path */}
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
                isActive ? `View details for ${shoe.name}` : `Focus ${shoe.name}`
              }
              onClick={() => {
                if (isActive) openDetail(idx);
                else setActiveIndex(idx);
              }}
              className="absolute w-[64vw] max-w-[460px] sm:w-[44vw] sm:max-w-[520px] lg:w-[38vw] lg:max-w-[560px] aspect-[1400/680] flex items-center justify-center focus:outline-none cursor-pointer"
            >
              {/* Soft ground shadow beneath the sneaker */}
              <div
                aria-hidden="true"
                className={`absolute left-1/2 -translate-x-1/2 bottom-[5%] w-[80%] h-[22px] rounded-full pointer-events-none transition-opacity duration-500 ${
                  isActive
                    ? 'bg-black/[0.18] blur-[14px] opacity-100'
                    : 'bg-black/[0.08] blur-[10px] opacity-60'
                }`}
              />

              <img
                src={shoe.image}
                alt={`${shoe.name} — ${shoe.colorway}`}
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

      {/* Left Editorial Block */}
      <div
        ref={editorialRef}
        data-testid="editorial-block"
        className="absolute z-30 left-5 sm:left-8 lg:left-12 bottom-6 sm:bottom-auto sm:top-24 lg:top-28 max-w-[280px] sm:max-w-[360px] transition-opacity duration-200"
      >
        <h1 className="font-display text-[clamp(2.75rem,5vw,4.25rem)] font-bold tracking-[-0.035em] leading-[1.02] text-[#141414] text-balance">
          {activeSneaker.name}
        </h1>

        <p className="mt-3 font-sans text-[14px] leading-[1.6] text-black/65 max-w-[44ch] line-clamp-2 text-pretty">
          {activeSneaker.description}
        </p>

        <div className="mt-5 flex items-center gap-4">
          <span
            data-testid="carousel-inr-price"
            className="font-display text-[20px] sm:text-[22px] font-semibold tracking-[-0.02em] tabular-nums text-[#141414]"
          >
            {formatINR(activeSneaker.price)}
          </span>

          <button
            type="button"
            onClick={() => openDetail()}
            data-testid="view-details-btn"
            className="rounded-full bg-white/70 backdrop-blur-md border border-black/[0.08] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] px-5 py-2 font-sans text-[13px] font-medium text-[#141414] theme-transition transition-all duration-150 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>

      {/* Right Index (01–06) on right edge */}
      <div
        aria-hidden="true"
        className="absolute z-10 right-5 sm:right-8 lg:right-12 bottom-20 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 pointer-events-none select-none"
      >
        <span
          ref={indexWatermarkRef}
          data-testid="right-index-watermark"
          className="block font-display font-extralight text-[clamp(4rem,8vw,7rem)] leading-none tracking-[-0.04em] text-black/[0.06] tabular-nums"
        >
          {activeSneaker.id}
        </span>
      </div>

      {/* Compact Pager Controls */}
      <div className="absolute z-30 bottom-6 sm:bottom-8 right-5 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 flex items-center gap-2 rounded-full bg-white/70 backdrop-blur-md border border-black/[0.08] px-3.5 py-1.5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] theme-transition">
        <button
          type="button"
          onClick={prevSneaker}
          aria-label="Previous sneaker"
          data-testid="carousel-prev-btn"
          className="w-7 h-7 rounded-full border border-transparent flex items-center justify-center text-[#141414] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] active:scale-[0.985] theme-transition transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>

        <span
          data-testid="carousel-pager"
          className="px-1.5 font-mono-tech text-[12px] font-medium tracking-[0.04em] text-[#141414] tabular-nums"
        >
          {activeSneaker.id} / 06
        </span>

        <button
          type="button"
          onClick={nextSneaker}
          aria-label="Next sneaker"
          data-testid="carousel-next-btn"
          className="w-7 h-7 rounded-full border border-transparent flex items-center justify-center text-[#141414] hover:border-[var(--accent)] hover:bg-[var(--accent-soft)] active:scale-[0.985] theme-transition transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.8} />
        </button>
      </div>
    </section>
  );
}
