import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import type { Sneaker, SneakerColorway } from '../../data/sneakers';

interface BagDropAnimationProps {
  sneaker: Sneaker;
  colorway: SneakerColorway;
  isActive: boolean;
  onCatch: () => void;
  onRevealHero: () => void;
  onComplete: () => void;
}

export function BagDropAnimation({
  sneaker,
  colorway,
  isActive,
  onCatch,
  onRevealHero,
  onComplete,
}: BagDropAnimationProps) {
  const backLayerRef = useRef<HTMLDivElement>(null);
  const dropShoeRef = useRef<HTMLDivElement>(null);
  const frontLayerRef = useRef<HTMLDivElement>(null);

  const onCatchRef = useRef(onCatch);
  const onRevealHeroRef = useRef(onRevealHero);
  const onCompleteRef = useRef(onComplete);

  onCatchRef.current = onCatch;
  onRevealHeroRef.current = onRevealHero;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isActive) return;

    const bagLayers = [backLayerRef.current, frontLayerRef.current].filter(
      Boolean
    ) as HTMLDivElement[];

    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current();
      },
    });

    // Step 1 (0.0s – 0.3s): Matte-black SHOELADA bag rises from bottom of left stage
    if (bagLayers.length > 0) {
      tl.fromTo(
        bagLayers,
        { y: 120, opacity: 0, scaleX: 1, scaleY: 1 },
        {
          y: 0,
          opacity: 1,
          duration: 0.3,
          ease: 'power3.out',
        },
        0
      );
    }

    // Step 1 (0.0s – 0.3s): Sneaker lifts slightly and scales down above the bag mouth
    if (dropShoeRef.current) {
      tl.fromTo(
        dropShoeRef.current,
        {
          x: 0,
          y: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
        },
        {
          x: 0,
          y: -80,
          scale: 0.42,
          rotation: -8,
          opacity: 1,
          duration: 0.3,
          ease: 'power3.out',
        },
        0
      )
        // Step 2 (0.3s – 0.7s): Shrunken sneaker drops straight down into bag opening (z-20) behind front face (z-30)
        .to(
          dropShoeRef.current,
          {
            x: 0,
            y: 35,
            scale: 0.28,
            rotation: -10,
            opacity: 0,
            duration: 0.4,
            ease: 'power2.in',
          },
          0.3
        );
    }

    // Step 3 (0.68s – 0.95s): Weight-catch bounce when sneaker lands inside
    if (bagLayers.length > 0) {
      tl.to(
        bagLayers,
        {
          scaleY: 0.92,
          scaleX: 1.05,
          y: 8,
          duration: 0.09,
          ease: 'power2.out',
          transformOrigin: '50% 85%',
        },
        0.68
      )
        .to(
          bagLayers,
          {
            scaleY: 1,
            scaleX: 1,
            y: 0,
            duration: 0.18,
            ease: 'elastic.out(1, 0.5)',
            transformOrigin: '50% 85%',
          },
          0.77
        )
        // Step 4 (1.05s – 1.35s): Add to bag (navbar badge pop), reveal hero sneaker, glide bag out downward
        .call(
          () => {
            onCatchRef.current();
            onRevealHeroRef.current();
          },
          undefined,
          1.05
        )
        .to(
          bagLayers,
          {
            y: 60,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
          },
          1.05
        );
    }

    return () => {
      tl.kill();
    };
  }, [isActive]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
    >
      {/* Layer 1: Back Layer (z-10) — back rope handle, inner gusset & charcoal bag opening */}
      <div
        ref={backLayerRef}
        data-testid="shoelada-bag-back"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[64px] sm:-translate-y-[85px] z-10 w-[160px] sm:w-[224px] h-[200px] sm:h-[280px] opacity-0 pointer-events-none"
      >
        {/* Back thin rope handle & open interior lip aligned cleanly above Front Branded Face */}
        <div className="absolute top-[10px] sm:top-[22px] left-1/2 -translate-x-1/2 w-[144px] sm:w-[206px] flex flex-col items-center">
          <svg
            width="102"
            height="42"
            viewBox="0 0 102 42"
            fill="none"
            className="-mb-2.5 w-[78px] sm:w-[102px] h-[34px] sm:h-[42px]"
          >
            <path
              d="M20 42 C20 10, 82 10, 82 42"
              stroke="#1c1c1c"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M22 42 C22 13, 80 13, 80 42"
              stroke="#2f2f2f"
              strokeWidth="1"
              strokeLinecap="round"
              strokeDasharray="2 3"
            />
          </svg>
          {/* Open bag mouth interior */}
          <div className="w-full h-[14px] sm:h-[20px] rounded-t-[4px] bg-gradient-to-b from-[#0b0b0b] to-[#121212] border-x border-t border-white/[0.12] shadow-inner" />
        </div>
      </div>

      {/* Layer 2: Animated Sneaker Layer (z-20) — matches hero size/origin for zero-jump lift & drop */}
      <div
        ref={dropShoeRef}
        data-testid="dropping-sneaker-clone"
        className="relative z-20 w-full max-w-[600px] aspect-[1400/680] flex items-center justify-center opacity-0 pointer-events-none no-select-drag"
      >
        <img
          src={colorway.image ?? sneaker.image}
          alt=""
          draggable={false}
          style={{ filter: colorway.filter }}
          onError={(e) => {
            e.currentTarget.src = sneaker.fallbackSvg;
          }}
          className="w-full h-full object-contain"
        />
      </div>

      {/* Layer 3: Front Branded Face (z-30) — matte #181818 luxury paper face with vertical sheen, front rope handle & white SHOELADA emblem + wordmark */}
      <div
        ref={frontLayerRef}
        data-testid="shoelada-drop-bag"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[64px] sm:-translate-y-[85px] z-30 w-[160px] sm:w-[224px] h-[200px] sm:h-[280px] opacity-0 pointer-events-none"
      >
        {/* Front thin rope handle */}
        <svg
          width="102"
          height="38"
          viewBox="0 0 102 38"
          fill="none"
          className="absolute top-[18px] sm:top-[35px] left-1/2 -translate-x-1/2 z-20 w-[78px] sm:w-[102px] h-[30px] sm:h-[38px]"
        >
          <path
            d="M22 38 C22 10, 80 10, 80 38"
            stroke="#161616"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M23.5 38 C23.5 13, 78.5 13, 78.5 38"
            stroke="#363636"
            strokeWidth="0.9"
            strokeLinecap="round"
            strokeDasharray="2 3"
          />
        </svg>

        {/* Front #181818 Matte Paper Bag Face */}
        <div className="absolute top-[44px] sm:top-[70px] left-1/2 -translate-x-1/2 w-[144px] sm:w-[206px] h-[132px] sm:h-[188px] rounded-b-[10px] rounded-t-[2px] bg-[#181818] border border-white/[0.08] shadow-[0_28px_46px_rgba(0,0,0,0.34)] flex flex-col items-center justify-between py-3 sm:py-4 px-4 sm:px-5 overflow-hidden">
          {/* Subtle vertical matte-paper sheen & soft fold highlight */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-white/[0.02] via-white/[0.08] to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-[22%] w-[18%] bg-gradient-to-r from-transparent via-white/[0.05] to-transparent pointer-events-none"
          />

          {/* Top thin-rope grommets */}
          <div className="relative z-10 w-full flex items-center justify-center gap-[40px] sm:gap-[52px]">
            <span className="w-[5px] sm:w-[6px] h-[5px] sm:h-[6px] rounded-full bg-[#0b0b0b] ring-1 ring-white/20" />
            <span className="w-[5px] sm:w-[6px] h-[5px] sm:h-[6px] rounded-full bg-[#0b0b0b] ring-1 ring-white/20" />
          </div>

          {/* Centered White SHOELADA Emblem + Wordmark */}
          <div className="relative z-10 flex flex-col items-center">
            <svg
              width="24"
              height="24"
              viewBox="0 0 22 22"
              fill="none"
              aria-hidden="true"
              className="mb-1.5 sm:mb-2 w-5 h-5 sm:w-6 sm:h-6"
            >
              <defs>
                <mask id="bag-shoelada-mark">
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
                fill="#ffffff"
                mask="url(#bag-shoelada-mark)"
              />
            </svg>
            <span className="font-display font-extrabold uppercase tracking-[0.24em] pl-[0.24em] text-[10.5px] sm:text-[13px] text-white leading-none">
              SHOELADA
            </span>
          </div>

          <span className="relative z-10 font-mono text-[7px] sm:text-[8px] uppercase tracking-[0.22em] text-white/40">
            STUDIO ARCHIVE
          </span>
        </div>

        {/* Soft studio floor shadow */}
        <div className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-[124px] sm:w-[160px] h-[12px] sm:h-[14px] rounded-full bg-black/30 blur-[10px]" />
      </div>
    </div>
  );
}
