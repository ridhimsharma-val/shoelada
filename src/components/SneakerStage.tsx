import { useCallback, useEffect, useRef, useState } from 'react';
import type { Sneaker } from '../data/sneakers';
import { FloatingQuickAddCard } from './FloatingQuickAddCard';
import { RadialDial } from './RadialDial';
import { SoleRuler } from './SoleRuler';

interface SneakerStageProps {
  sneakers: Sneaker[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  selectedEu: number;
  rulerLabel: string;
  wishlist: Record<string, boolean>;
  onToggleWishlist: (id: Sneaker['id']) => void;
  onAddToBag: (sneaker: Sneaker, euSize: number) => void;
}

export function SneakerStage({
  sneakers,
  activeIndex,
  onSelectIndex,
  selectedEu,
  rulerLabel,
  wishlist,
  onToggleWishlist,
  onAddToBag,
}: SneakerStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [visualPos, setVisualPos] = useState<number>(activeIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const posRef = useRef<number>(activeIndex);
  const velRef = useRef<number>(0); // units of index per ms
  const targetRef = useRef<number>(activeIndex);
  const draggingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const activeSneaker = sneakers[activeIndex];

  const stopAnim = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startSpringTo = useCallback(
    (target: number) => {
      targetRef.current = target;
      stopAnim();

      let lastTime = performance.now();

      const step = (now: number) => {
        if (draggingRef.current) return;
        const dt = Math.min(32, Math.max(4, now - lastTime));
        lastTime = now;

        const diff = targetRef.current - posRef.current;
        // Critically damped spring step
        const stiffness = 0.00052;
        const damping = Math.pow(0.84, dt / 16.667);
        velRef.current = (velRef.current + diff * stiffness * dt) * damping;
        posRef.current += velRef.current * dt;

        if (Math.abs(diff) < 0.0012 && Math.abs(velRef.current) < 0.00008) {
          posRef.current = targetRef.current;
          velRef.current = 0;
          setVisualPos(targetRef.current);
          rafRef.current = null;
          return;
        }

        setVisualPos(posRef.current);
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [stopAnim]
  );

  // Sync external activeIndex changes (buttons, keyboard, grid view, search)
  useEffect(() => {
    if (!draggingRef.current) {
      startSpringTo(activeIndex);
    }
    return () => stopAnim();
  }, [activeIndex, startSpringTo, stopAnim]);

  // Dismiss pinned floating card on outside click or Escape
  useEffect(() => {
    if (!isPinned) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsPinned(false);
    };
    const onDocDown = (e: PointerEvent) => {
      if (stageRef.current && !stageRef.current.contains(e.target as Node)) {
        setIsPinned(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDocDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDocDown);
    };
  }, [isPinned]);

  const clearHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleZoneEnter = () => {
    clearHoverTimer();
    setIsHovered(true);
  };

  const handleZoneLeave = () => {
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      setIsHovered(false);
    }, 170);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    stopAnim();
    const startX = e.clientX;
    const startY = e.clientY;
    const startPos = posRef.current;
    const maxIdx = sneakers.length - 1;
    const stageWidth = Math.max(320, stageRef.current?.clientWidth ?? 680);
    const pxPerStep = Math.min(460, stageWidth * 0.56);

    let lastX = startX;
    let lastTime = performance.now();
    let maxMoved = 0;
    let didDrag = false;
    let axisLocked: 'x' | 'y' | null = null;

    draggingRef.current = true;
    velRef.current = 0;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      maxMoved = Math.max(maxMoved, Math.hypot(dx, dy));

      if (!axisLocked && maxMoved > 6) {
        axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }

      if (axisLocked === 'y') return;

      if (Math.abs(dx) > 6 && !didDrag) {
        didDrag = true;
        setIsDragging(true);
        setIsPinned(false);
      }

      if (!didDrag) return;

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const rawPos = startPos - dx / pxPerStep;

      // Rubber-band resistance at both ends
      let dampedPos = rawPos;
      if (rawPos < 0) {
        dampedPos = rawPos * 0.28;
      } else if (rawPos > maxIdx) {
        dampedPos = maxIdx + (rawPos - maxIdx) * 0.28;
      }

      const instVel = -(ev.clientX - lastX) / pxPerStep / dt;
      velRef.current = velRef.current * 0.55 + instVel * 0.45;

      posRef.current = dampedPos;
      setVisualPos(dampedPos);

      lastX = ev.clientX;
      lastTime = now;
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      draggingRef.current = false;
      setIsDragging(false);

      if (!didDrag && maxMoved <= 7) {
        // Clean click/tap on the sneaker toggles the floating quick-add card
        const targetEl = ev.target as HTMLElement | null;
        if (targetEl?.closest('[data-sneaker-hitbox="true"]')) {
          setIsPinned((prev) => !prev);
        } else {
          setIsPinned(false);
        }
        startSpringTo(activeIndex);
        return;
      }

      if (axisLocked === 'y') {
        startSpringTo(activeIndex);
        return;
      }

      // Momentum projection + flick bias
      const flickOffset = velRef.current * 155;
      let next = Math.round(posRef.current + flickOffset);

      // Ensure fast flick moves at least one shoe if intent was clear
      const dxTotal = ev.clientX - startX;
      if (next === activeIndex) {
        if (velRef.current > 0.00055 || dxTotal < -65) next = activeIndex + 1;
        else if (velRef.current < -0.00055 || dxTotal > 65) next = activeIndex - 1;
      }

      next = Math.max(0, Math.min(maxIdx, next));
      onSelectIndex(next);
      startSpringTo(next);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const absX = Math.abs(e.deltaX);
    const absY = Math.abs(e.deltaY);
    if (absX > absY * 1.4 && absX > 24) {
      const now = performance.now();
      if (now - wheelLockRef.current < 420) return;
      wheelLockRef.current = now;
      if (e.deltaX > 0 && activeIndex < sneakers.length - 1) {
        setIsPinned(false);
        onSelectIndex(activeIndex + 1);
      } else if (e.deltaX < 0 && activeIndex > 0) {
        setIsPinned(false);
        onSelectIndex(activeIndex - 1);
      }
    }
  };

  const showQuickAdd = (isHovered || isPinned) && !isDragging;

  return (
    <section
      ref={stageRef}
      aria-label="Interactive sneaker showcase stage"
      onPointerDown={handlePointerDown}
      onWheel={handleWheel}
      className={`relative flex-1 w-full flex flex-col items-center justify-center px-4 sm:px-8 lg:px-12 py-2 sm:py-3 overflow-hidden touch-pan-y ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Top: Radial Precision Arc */}
      <div className="w-full mb-1 sm:mb-2 z-20">
        <RadialDial visualIndex={visualPos} activeLabel={activeSneaker.sku} />
      </div>

      {/* Centerpiece: Giant Kinetic Typography + Interactive Side-Profile Sneaker + Quick-Add Card */}
      <div className="relative w-full max-w-[920px] flex flex-col items-center justify-center">
        {/* Kinetic Background Wordmark Layer */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[37%] sm:top-[43%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-10 overflow-visible"
        >
          {sneakers.map((shoe, idx) => {
            const offset = idx - visualPos;
            const opacity = Math.max(0, 1 - Math.abs(offset) * 1.25);
            const scale = 1 - Math.min(0.08, Math.abs(offset) * 0.06);
            return (
              <span
                key={shoe.id}
                style={{
                  transform: `translate3d(${offset * 52}%, 0, 0) scale(${scale})`,
                  opacity,
                  willChange: 'transform, opacity',
                }}
                className="absolute font-display font-black uppercase tracking-[-0.045em] leading-[0.84] text-[clamp(6.2rem,26.5vw,16.5rem)] text-[#111111]/[0.1] whitespace-nowrap"
              >
                {shoe.wordmark}
              </span>
            );
          })}
        </div>

        {/* Sneaker Showcase + Hover/Tap Hitbox */}
        <div
          className="relative z-20 w-full max-w-[740px] aspect-[1400/680] flex items-center justify-center"
          onMouseEnter={handleZoneEnter}
          onMouseLeave={handleZoneLeave}
        >
          {/* Floating Quick-Add Card (On Hover / Tap) */}
          {showQuickAdd && (
            <div className="absolute z-40 right-1/2 translate-x-1/2 sm:translate-x-0 sm:right-[3%] md:right-[5%] -top-3 sm:top-[6%] pointer-events-none">
              <FloatingQuickAddCard
                sneaker={activeSneaker}
                selectedEu={selectedEu}
                isWishlisted={Boolean(wishlist[activeSneaker.id])}
                onToggleWishlist={onToggleWishlist}
                onAddToBag={onAddToBag}
                onMouseEnterCard={handleZoneEnter}
                onMouseLeaveCard={handleZoneLeave}
              />
            </div>
          )}

          {/* Soft Studio Contact Shadow anchored to the outsole baseline (y ~ 91.9%) */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 bottom-[7.4%] w-[78%] h-[20px] pointer-events-none flex items-center justify-center"
          >
            <div className="w-full h-[16px] rounded-full bg-black/[0.13] blur-[10px]" />
            <div className="absolute w-[88%] h-[4px] rounded-full bg-black/[0.18] blur-[2.5px]" />
          </div>

          {/* 4 Side-Profile Sneakers with inertia translation & subtle counter-tilt */}
          {sneakers.map((shoe, idx) => {
            const offset = idx - visualPos;
            const opacity = Math.max(0, 1 - Math.abs(offset) * 1.18);
            const scale = 1 - Math.min(0.11, Math.abs(offset) * 0.08);
            const tiltDeg = offset * -2.2;
            const isActive = idx === activeIndex;

            return (
              <div
                key={shoe.id}
                data-sneaker-hitbox={isActive ? 'true' : undefined}
                style={{
                  transform: `translate3d(${offset * 76}%, 0, 0) scale(${scale}) rotate(${tiltDeg}deg)`,
                  opacity,
                  willChange: 'transform, opacity',
                }}
                className={`absolute inset-0 flex items-center justify-center no-select-drag ${
                  isActive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <img
                  src={shoe.image}
                  alt={`${shoe.modelName} — ${shoe.colorway} side profile`}
                  draggable={false}
                  className="w-full h-full object-contain no-select-drag drop-shadow-[0_14px_22px_rgba(17,17,17,0.08)]"
                />
              </div>
            );
          })}
        </div>

        {/* Precision Sole Ruler aligned flush beneath the sneaker's outsole */}
        <div className="relative z-20 w-full max-w-[740px] -mt-[5.2%]">
          <SoleRuler calibratedLabel={rulerLabel} />
        </div>
      </div>

      {/* Subtle interaction hint (fades smoothly, non-intrusive) */}
      <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-center text-[10px] sm:text-[10.5px] font-mono tracking-[0.11em] uppercase text-[#6B6A66]/75 select-none pointer-events-none">
        <span className="whitespace-nowrap">Drag to rotate</span>
        <span className="text-[#111111]/25">·</span>
        <span className="whitespace-nowrap">Hover or tap shoe for quick add</span>
      </div>
    </section>
  );
}
