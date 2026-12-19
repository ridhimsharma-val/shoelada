import gsap from 'gsap';
import { AnimatePresence } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';
import { FloatingCard } from '../ui/FloatingCard';

interface TransitionState {
  currentIndex: number;
  prevIndex: number | null;
  direction: 1 | -1;
  transitionId: number;
}

interface DragSnapshot {
  x: number;
  rotation: number;
  scale: number;
  wordOpacity: number;
}

const ORBITAL_ORIGIN = '50% 240%';

export function SneakerStage() {
  const activeIndex = useStore((s) => s.activeIndex);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setDragDeltaX = useStore((s) => s.setDragDeltaX);

  const stageRef = useRef<HTMLDivElement>(null);
  const incomingShoeRef = useRef<HTMLDivElement>(null);
  const outgoingShoeRef = useRef<HTMLDivElement>(null);
  const incomingWordRef = useRef<HTMLSpanElement>(null);
  const outgoingWordRef = useRef<HTMLSpanElement>(null);

  const hoverTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef<number>(0);
  const dragSnapshotRef = useRef<DragSnapshot | null>(null);
  const activeTransitionIdRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  const [transition, setTransition] = useState<TransitionState>({
    currentIndex: activeIndex,
    prevIndex: null,
    direction: 1,
    transitionId: 0,
  });

  if (activeIndex !== transition.currentIndex) {
    const dir: 1 | -1 = activeIndex > transition.currentIndex ? 1 : -1;
    setTransition({
      currentIndex: activeIndex,
      prevIndex: transition.currentIndex,
      direction: dir,
      transitionId: transition.transitionId + 1,
    });
  }

  // Orbital wheel sweep for sneakers + heavy blur crossfade strictly on the giant background word
  useLayoutEffect(() => {
    const { prevIndex, direction, transitionId } = transition;
    if (prevIndex === null) return;

    activeTransitionIdRef.current = transitionId;
    const snap = dragSnapshotRef.current;
    dragSnapshotRef.current = null;

    const tl = gsap.timeline({
      onComplete: () => {
        if (activeTransitionIdRef.current === transitionId) {
          setTransition((s) =>
            s.transitionId === transitionId ? { ...s, prevIndex: null } : s
          );
        }
      },
    });

    // 1. Outgoing sneaker sweeps off along wide orbital arc (minimal blur(2px) ghost trail)
    if (outgoingShoeRef.current) {
      tl.fromTo(
        outgoingShoeRef.current,
        {
          x: snap?.x ?? 0,
          y: 0,
          rotation: snap?.rotation ?? 0,
          scale: snap?.scale ?? 1,
          opacity: 1,
          filter: 'blur(0px)',
          transformOrigin: ORBITAL_ORIGIN,
        },
        {
          x: -direction * 260,
          y: 0,
          rotation: -direction * 14,
          scale: 0.88,
          opacity: 0,
          filter: 'blur(2px)',
          transformOrigin: ORBITAL_ORIGIN,
          duration: 0.55,
          ease: 'power3.inOut',
          overwrite: 'auto',
        },
        0
      );
    }

    // 2. Incoming sneaker enters razor-sharp (filter: "none") from opposite side of the orbital arc
    if (incomingShoeRef.current) {
      tl.fromTo(
        incomingShoeRef.current,
        {
          x: direction * 260,
          y: 0,
          rotation: direction * 14,
          scale: 0.9,
          opacity: 0,
          filter: 'none',
          transformOrigin: ORBITAL_ORIGIN,
        },
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          filter: 'none',
          transformOrigin: ORBITAL_ORIGIN,
          duration: 0.65,
          ease: 'power3.out',
          overwrite: 'auto',
        },
        0
      );
    }

    // 3. Outgoing background word heavy blur crossfade (centered behind shoe)
    if (outgoingWordRef.current) {
      tl.fromTo(
        outgoingWordRef.current,
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: snap?.wordOpacity ?? 1,
          filter: 'blur(0px)',
        },
        {
          x: 0,
          y: 0,
          scale: 0.94,
          opacity: 0,
          filter: 'blur(14px)',
          duration: 0.5,
          ease: 'power2.inOut',
          overwrite: 'auto',
        },
        0
      );
    }

    // 4. Incoming background word sharpens from heavy blur
    if (incomingWordRef.current) {
      tl.fromTo(
        incomingWordRef.current,
        {
          x: 0,
          y: 0,
          scale: 1.06,
          opacity: 0,
          filter: 'blur(14px)',
        },
        {
          x: 0,
          y: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.6,
          ease: 'power3.out',
          overwrite: 'auto',
        },
        0
      );
    }

    return () => {
      tl.kill();
    };
  }, [transition.transitionId]);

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
    dragSnapshotRef.current = null;
    if (incomingShoeRef.current) {
      gsap.to(incomingShoeRef.current, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
        filter: 'none',
        transformOrigin: ORBITAL_ORIGIN,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    if (incomingWordRef.current) {
      gsap.to(incomingWordRef.current, {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.5,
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
    let latestSnap: DragSnapshot = {
      x: 0,
      rotation: 0,
      scale: 1,
      wordOpacity: 1,
    };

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

      const atStart = activeIndex === 0 && dx > 0;
      const atEnd = activeIndex === SNEAKERS.length - 1 && dx < 0;
      const resistance = atStart || atEnd ? 0.25 : 0.65;
      const effectiveDx = dx * resistance;
      const rot = effectiveDx * 0.054;
      const scl = 1 - Math.min(0.08, Math.abs(effectiveDx) * 0.00035);
      const wordOpacity = Math.max(0.55, 1 - Math.abs(effectiveDx) * 0.0018);

      latestSnap = { x: effectiveDx, rotation: rot, scale: scl, wordOpacity };
      setDragDeltaX(effectiveDx);

      if (incomingShoeRef.current) {
        gsap.set(incomingShoeRef.current, {
          x: effectiveDx,
          rotation: rot,
          scale: scl,
          transformOrigin: ORBITAL_ORIGIN,
        });
      }
      if (incomingWordRef.current) {
        gsap.set(incomingWordRef.current, {
          opacity: wordOpacity,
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
        dragSnapshotRef.current = latestSnap;
        setActiveIndex(activeIndex + 1);
      } else if (shouldPrev) {
        dragSnapshotRef.current = latestSnap;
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

  const activeSneaker = SNEAKERS[transition.currentIndex];
  const outgoingSneaker =
    transition.prevIndex !== null ? SNEAKERS[transition.prevIndex] : null;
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
      {/* Centered Giant Background Words (heavy blur crossfade strictly on text) */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[37%] sm:top-[46%] -translate-y-1/2 flex items-center justify-center pointer-events-none select-none z-10 overflow-visible"
      >
        {outgoingSneaker && (
          <span
            key={`out-word-${outgoingSneaker.id}-${transition.transitionId}`}
            ref={outgoingWordRef}
            className="absolute font-display font-black uppercase text-[23vw] md:text-[220px] tracking-tight leading-none text-[#0a0a0a] select-none whitespace-nowrap"
          >
            {outgoingSneaker.bigWord}
          </span>
        )}
        <span
          key={`in-word-${activeSneaker.id}`}
          ref={incomingWordRef}
          className="font-display font-black uppercase text-[23vw] md:text-[220px] tracking-tight leading-none text-[#0a0a0a] select-none whitespace-nowrap"
        >
          {activeSneaker.bigWord}
        </span>
      </div>

      {/* Orbital Dual-Layer Sneakers & Hover/Tap Floating Card */}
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

        {/* Outgoing Sneaker (clean ghost trail sweeping along wide orbital arc) */}
        {outgoingSneaker && (
          <div
            key={`out-shoe-${outgoingSneaker.id}-${transition.transitionId}`}
            ref={outgoingShoeRef}
            style={{ transformOrigin: ORBITAL_ORIGIN }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none no-select-drag"
          >
            <img
              src={outgoingSneaker.image}
              alt=""
              aria-hidden="true"
              draggable={false}
              onError={(e) => {
                e.currentTarget.src = outgoingSneaker.fallbackSvg;
              }}
              className="w-full h-full object-contain no-select-drag drop-shadow-[0_20px_28px_rgba(0,0,0,0.22)]"
            />
          </div>
        )}

        {/* Incoming / Active Sneaker (razor-sharp orbital sweep landing at center) */}
        <div
          key={`in-shoe-${activeSneaker.id}`}
          ref={incomingShoeRef}
          data-sneaker-hitbox="true"
          style={{ transformOrigin: ORBITAL_ORIGIN }}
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
