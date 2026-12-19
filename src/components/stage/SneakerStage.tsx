import gsap from 'gsap';
import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { FloatingCard } from '../ui/FloatingCard';

export function SneakerStage() {
  const activeIndex = useStore((s) => s.activeIndex);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setDragDeltaX = useStore((s) => s.setDragDeltaX);

  const stageRef = useRef<HTMLDivElement>(null);
  const shoeRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const prevIndexRef = useRef<number>(activeIndex);
  const hasMountedRef = useRef(false);
  const hoverTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const activeSneaker = SNEAKERS[activeIndex];

  // Smooth GSAP crossfade + horizontal slide & scale transition on silhouette change
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevIndexRef.current = activeIndex;
      return;
    }

    const dir = activeIndex >= prevIndexRef.current ? 1 : -1;
    prevIndexRef.current = activeIndex;

    if (shoeRef.current) {
      gsap.fromTo(
        shoeRef.current,
        {
          opacity: 0,
          x: dir * 68,
          scale: 0.94,
          rotation: dir * -1.8,
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          rotation: 0,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }

    if (wordRef.current) {
      gsap.fromTo(
        wordRef.current,
        {
          opacity: 0,
          x: dir * 96,
          scale: 0.97,
        },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    }
  }, [activeIndex]);

  // Dismiss pinned floating card on outside tap or Escape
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

  const snapStageBack = () => {
    if (shoeRef.current) {
      gsap.to(shoeRef.current, {
        x: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (wordRef.current) {
      gsap.to(wordRef.current, {
        x: 0,
        scale: 1,
        opacity: 1,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const startX = e.clientX;
    const startY = e.clientY;
    let lastX = startX;
    let lastTime = performance.now();
    let maxMoved = 0;
    let didDrag = false;
    let axisLocked: 'x' | 'y' | null = null;
    let velocityPxMs = 0;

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
      const instVel = (ev.clientX - lastX) / dt;
      velocityPxMs = velocityPxMs * 0.55 + instVel * 0.45;
      lastX = ev.clientX;
      lastTime = now;

      // Apply soft rubber-band damping beyond stage bounds
      const atStart = activeIndex === 0 && dx > 0;
      const atEnd = activeIndex === SNEAKERS.length - 1 && dx < 0;
      const resistance = atStart || atEnd ? 0.28 : 0.62;
      const effectiveDx = dx * resistance;

      setDragDeltaX(effectiveDx);

      if (shoeRef.current) {
        gsap.set(shoeRef.current, {
          x: effectiveDx,
          rotation: effectiveDx * 0.015,
          scale: 1 - Math.min(0.05, Math.abs(effectiveDx) * 0.00025),
        });
      }
      if (wordRef.current) {
        gsap.set(wordRef.current, {
          x: effectiveDx * 0.48,
          opacity: Math.max(0.45, 1 - Math.abs(effectiveDx) * 0.0018),
        });
      }
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      setIsDragging(false);
      setDragDeltaX(0);

      if (!didDrag && maxMoved <= 7) {
        const targetEl = ev.target as HTMLElement | null;
        if (targetEl?.closest('[data-sneaker-hitbox="true"]')) {
          setIsPinned((prev) => !prev);
        } else {
          setIsPinned(false);
        }
        snapStageBack();
        return;
      }

      if (axisLocked === 'y') {
        snapStageBack();
        return;
      }

      const dxTotal = ev.clientX - startX;
      const shouldNext =
        (dxTotal < -48 || velocityPxMs < -0.35) &&
        activeIndex < SNEAKERS.length - 1;
      const shouldPrev =
        (dxTotal > 48 || velocityPxMs > 0.35) && activeIndex > 0;

      if (shouldNext) {
        setActiveIndex(activeIndex + 1);
      } else if (shouldPrev) {
        setActiveIndex(activeIndex - 1);
      } else {
        snapStageBack();
      }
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
      if (e.deltaX > 0 && activeIndex < SNEAKERS.length - 1) {
        setIsPinned(false);
        setActiveIndex(activeIndex + 1);
      } else if (e.deltaX < 0 && activeIndex > 0) {
        setIsPinned(false);
        setActiveIndex(activeIndex - 1);
      }
    }
  };

  const showQuickAdd = (isHovered || isPinned) && !isDragging;

  return (
    <div
      ref={stageRef}
      aria-label="Interactive sneaker showcase stage"
      onPointerDown={handlePointerDown}
      onWheel={handleWheel}
      className={`relative w-full max-w-[920px] flex flex-col items-center justify-center touch-pan-y select-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
    >
      {/* Giant Kinetic Background Word */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[37%] sm:top-[46%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-10 overflow-visible"
      >
        <span
          ref={wordRef}
          className="font-display font-black uppercase text-[23vw] md:text-[220px] tracking-tight leading-none text-[#0a0a0a] select-none whitespace-nowrap"
        >
          {activeSneaker.bigWord}
        </span>
      </div>

      {/* Centered Side-Profile Sneaker & Hover/Tap Floating Card */}
      <div
        className="relative z-20 w-full max-w-[680px] xl:max-w-[740px] aspect-[1400/680] flex items-center justify-center"
        onMouseEnter={handleZoneEnter}
        onMouseLeave={handleZoneLeave}
      >
        <AnimatePresence>
          {showQuickAdd && (
            <div className="absolute z-40 right-1/2 translate-x-1/2 sm:translate-x-0 sm:right-[3%] md:right-[5%] -top-3 sm:top-[6%] pointer-events-none">
              <FloatingCard
                key={activeSneaker.id}
                sneaker={activeSneaker}
                onMouseEnterCard={handleZoneEnter}
                onMouseLeaveCard={handleZoneLeave}
              />
            </div>
          )}
        </AnimatePresence>

        {/* Soft Studio Contact Shadow anchored beneath outsole */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 bottom-[7.4%] w-[78%] h-[20px] pointer-events-none flex items-center justify-center"
        >
          <div className="w-full h-[16px] rounded-full bg-black/[0.16] blur-[10px]" />
          <div className="absolute w-[88%] h-[4px] rounded-full bg-black/[0.22] blur-[2.5px]" />
        </div>

        <div
          ref={shoeRef}
          data-sneaker-hitbox="true"
          className="relative w-full h-full flex items-center justify-center no-select-drag"
        >
          <img
            src={activeSneaker.image}
            alt={`${activeSneaker.modelName} — ${activeSneaker.colorway} side profile`}
            draggable={false}
            onError={(e) => {
              e.currentTarget.src = activeSneaker.fallbackSvg;
            }}
            className="w-full h-full object-contain no-select-drag drop-shadow-[0_20px_28px_rgba(0,0,0,0.22)]"
          />
        </div>
      </div>
    </div>
  );
}
