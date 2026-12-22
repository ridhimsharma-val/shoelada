import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import type { Sneaker } from '../../data/sneakers';

interface BagDropAnimationProps {
  sneaker: Sneaker;
  isActive: boolean;
  onCatch: () => void;
  onComplete: () => void;
}

export function BagDropAnimation({
  sneaker,
  isActive,
  onCatch,
  onComplete,
}: BagDropAnimationProps) {
  const bagWrapRef = useRef<HTMLDivElement>(null);
  const dropShoeRef = useRef<HTMLDivElement>(null);
  const onCatchRef = useRef(onCatch);
  const onCompleteRef = useRef(onComplete);

  onCatchRef.current = onCatch;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isActive) return;

    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current();
      },
    });

    if (bagWrapRef.current) {
      tl.fromTo(
        bagWrapRef.current,
        { y: 120, scale: 0.72, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.36, ease: 'back.out(1.65)' },
        0
      );
    }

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

    if (bagWrapRef.current) {
      tl.call(
        () => {
          onCatchRef.current();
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
        )
        .to(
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

    return () => {
      tl.kill();
    };
  }, [isActive]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
    >
      <div
        ref={bagWrapRef}
        data-testid="shoelada-drop-bag"
        className="relative w-[220px] sm:w-[250px] h-[250px] sm:h-[280px] opacity-0"
      >
        {/* Back twisted cord handles & open inner charcoal mouth (z-10) */}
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

        {/* Dropping Sneaker Clone (z-20, enters from above handles straight into bag mouth) */}
        <div
          ref={dropShoeRef}
          data-testid="dropping-sneaker-clone"
          className="absolute bottom-[172px] sm:bottom-[192px] left-1/2 -translate-x-1/2 z-20 w-[260px] sm:w-[300px] aspect-[1400/680] opacity-0 pointer-events-none"
        >
          <img
            src={sneaker.image}
            alt=""
            onError={(e) => {
              e.currentTarget.src = sneaker.fallbackSvg;
            }}
            className="w-full h-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.22)]"
          />
        </div>

        {/* Front Matte-Black SHOELADA Bag Wall (z-30, catches & masks dropped shoe) */}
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

        {/* Bag floor shadow */}
        <div className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-[165px] h-[14px] rounded-full bg-black/30 blur-[10px]" />
      </div>
    </div>
  );
}
