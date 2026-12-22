import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface BagDropAnimationProps {
  image: string;
  fallbackImage?: string;
  filter?: string;
  isActive: boolean;
  onCatch: () => void;
  onComplete: () => void;
}

export function BagDropAnimation({
  image,
  fallbackImage,
  filter = 'none',
  isActive,
  onCatch,
  onComplete,
}: BagDropAnimationProps) {
  const backdropRef = useRef<HTMLDivElement>(null);
  const backLayerRef = useRef<HTMLDivElement>(null);
  const dropShoeRef = useRef<HTMLDivElement>(null);
  const frontLayerRef = useRef<HTMLDivElement>(null);

  const onCatchRef = useRef(onCatch);
  const onCompleteRef = useRef(onComplete);

  onCatchRef.current = onCatch;
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    if (!isActive) return;

    const backdrop = backdropRef.current;
    const dropShoe = dropShoeRef.current;
    const bagLayers = [backLayerRef.current, frontLayerRef.current].filter(
      Boolean
    ) as HTMLDivElement[];

    if (backdrop) {
      gsap.set(backdrop, { opacity: 0 });
    }
    if (bagLayers.length > 0) {
      gsap.set(bagLayers, { y: 90, opacity: 0, scaleX: 1, scaleY: 1 });
    }
    if (dropShoe) {
      gsap.set(dropShoe, {
        x: 0,
        y: -155,
        scale: 0.65,
        rotation: -8,
        opacity: 0,
      });
    }

    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current();
      },
    });

    // Subtle backdrop fade-in (0.0s – 0.25s)
    if (backdrop) {
      tl.to(
        backdrop,
        {
          opacity: 1,
          duration: 0.25,
          ease: 'power2.out',
        },
        0
      );
    }

    // Bag Entrance (0.0s – 0.3s): 3-layer matte-black SHOELADA bag rises into viewport center
    if (bagLayers.length > 0) {
      tl.to(
        bagLayers,
        {
          y: 0,
          opacity: 1,
          duration: 0.3,
          ease: 'power3.out',
        },
        0
      );
    }

    // Sneaker Drop-In (0.2s – 0.65s): appears above bag mouth, then drops behind front face (z-30)
    if (dropShoe) {
      tl.to(
        dropShoe,
        {
          y: -150,
          scale: 0.65,
          rotation: -8,
          opacity: 1,
          duration: 0.13,
          ease: 'power2.out',
        },
        0.2
      )
        .to(
          dropShoe,
          {
            y: 25,
            scale: 0.38,
            rotation: 0,
            duration: 0.32,
            ease: 'power2.in',
          },
          0.33
        )
        .to(
          dropShoe,
          {
            opacity: 0,
            duration: 0.15,
            ease: 'power1.in',
          },
          0.5
        );
    }

    // Catch Bounce (0.62s – 0.9s): bag squishes slightly on impact then springs back
    if (bagLayers.length > 0) {
      tl.to(
        bagLayers,
        {
          scaleY: 0.93,
          scaleX: 1.04,
          y: 6,
          duration: 0.08,
          ease: 'power2.out',
          transformOrigin: '50% 85%',
        },
        0.62
      )
        .to(
          bagLayers,
          {
            scaleY: 1,
            scaleX: 1,
            y: 0,
            duration: 0.2,
            ease: 'elastic.out(1, 0.55)',
            transformOrigin: '50% 85%',
          },
          0.7
        )
        // Exit (1.0s – 1.3s): increment bag count (navbar badge pop) & fade bag/backdrop cleanly
        .call(
          () => {
            onCatchRef.current();
          },
          undefined,
          1.0
        )
        .to(
          bagLayers,
          {
            y: 50,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.in',
          },
          1.0
        );
    } else {
      tl.call(
        () => {
          onCatchRef.current();
        },
        undefined,
        1.0
      );
    }

    if (backdrop) {
      tl.to(
        backdrop,
        {
          opacity: 0,
          duration: 0.3,
          ease: 'power2.out',
        },
        1.0
      );
    }

    return () => {
      tl.kill();
    };
  }, [isActive]);

  if (!isActive || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      data-testid="bag-drop-overlay"
      className="fixed inset-0 z-[90] pointer-events-none flex items-center justify-center"
    >
      {/* Subtle lightweight studio backdrop */}
      <div
        ref={backdropRef}
        data-testid="bag-drop-backdrop"
        className="absolute inset-0 bg-black/10 backdrop-blur-[2px] opacity-0"
      />

      {/* Centered 3-Layer Bag Drop Stage */}
      <div className="relative z-10 grid place-items-center translate-y-8 sm:translate-y-9">
        {/* Layer 1: Back Layer (z-10) — back rope handle, inner gusset & charcoal bag opening */}
        <div
          ref={backLayerRef}
          data-testid="shoelada-bag-back"
          className="col-start-1 row-start-1 relative z-10 w-[184px] sm:w-[224px] h-[228px] sm:h-[280px] opacity-0 pointer-events-none"
        >
          <div className="absolute top-[14px] sm:top-[22px] left-1/2 -translate-x-1/2 w-[166px] sm:w-[206px] flex flex-col items-center">
            <svg
              width="102"
              height="42"
              viewBox="0 0 102 42"
              fill="none"
              className="-mb-2.5 w-[82px] sm:w-[102px] h-[34px] sm:h-[42px]"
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
            <div className="w-full h-[16px] sm:h-[20px] rounded-t-[4px] bg-gradient-to-b from-[#0b0b0b] to-[#121212] border-x border-t border-white/[0.12] shadow-inner" />
            {/* Rear matte interior backing */}
            <div className="w-full h-[138px] sm:h-[172px] bg-[#101010] rounded-b-[10px]" />
          </div>
        </div>

        {/* Layer 2: Self-Contained Animated Sneaker Layer (z-20) */}
        <div
          ref={dropShoeRef}
          data-testid="dropping-sneaker-clone"
          className="col-start-1 row-start-1 relative z-20 w-[236px] sm:w-[300px] aspect-[1400/680] flex items-center justify-center opacity-0 pointer-events-none no-select-drag"
        >
          <img
            src={image}
            alt=""
            draggable={false}
            style={{ filter }}
            onError={(e) => {
              if (fallbackImage && e.currentTarget.src !== fallbackImage) {
                e.currentTarget.src = fallbackImage;
              }
            }}
            className="w-full h-full object-contain drop-shadow-[0_14px_22px_rgba(0,0,0,0.22)]"
          />
        </div>

        {/* Layer 3: Front Branded Face (z-30) — matte #181818 luxury paper face */}
        <div
          ref={frontLayerRef}
          data-testid="shoelada-drop-bag"
          className="col-start-1 row-start-1 relative z-30 w-[184px] sm:w-[224px] h-[228px] sm:h-[280px] opacity-0 pointer-events-none"
        >
          {/* Front thin rope handle */}
          <svg
            width="102"
            height="38"
            viewBox="0 0 102 38"
            fill="none"
            className="absolute top-[25px] sm:top-[35px] left-1/2 -translate-x-1/2 z-20 w-[82px] sm:w-[102px] h-[30px] sm:h-[38px]"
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
          <div className="absolute top-[52px] sm:top-[70px] left-1/2 -translate-x-1/2 w-[166px] sm:w-[206px] h-[154px] sm:h-[188px] rounded-b-[10px] rounded-t-[2px] bg-[#181818] border border-white/[0.08] shadow-[0_28px_46px_rgba(0,0,0,0.34)] flex flex-col items-center justify-between py-3.5 sm:py-4 px-4 sm:px-5 overflow-hidden">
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
            <div className="relative z-10 w-full flex items-center justify-center gap-[42px] sm:gap-[52px]">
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
              <span className="font-display font-extrabold uppercase tracking-[0.24em] pl-[0.24em] text-[11px] sm:text-[13px] text-white leading-none">
                SHOELADA
              </span>
            </div>

            <span className="relative z-10 font-mono text-[7px] sm:text-[8px] uppercase tracking-[0.22em] text-white/40">
              STUDIO ARCHIVE
            </span>
          </div>

          {/* Soft studio floor shadow */}
          <div className="absolute bottom-[4px] left-1/2 -translate-x-1/2 w-[134px] sm:w-[160px] h-[12px] sm:h-[14px] rounded-full bg-black/30 blur-[10px]" />
        </div>
      </div>
    </div>,
    document.body
  );
}
