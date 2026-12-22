import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDone(true);
          onComplete?.();
        },
      });

      if (wordRef.current) {
        tl.fromTo(
          wordRef.current,
          { opacity: 0, letterSpacing: '0.62em', y: 10 },
          {
            opacity: 1,
            letterSpacing: '0.42em',
            y: 0,
            duration: 0.55,
            ease: 'power3.out',
          },
          0
        );
      }

      if (barRef.current) {
        tl.fromTo(
          barRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.65,
            ease: 'power2.inOut',
          },
          0.1
        );
      }

      if (containerRef.current) {
        tl.to(
          containerRef.current,
          {
            yPercent: -100,
            opacity: 0.98,
            duration: 0.65,
            ease: 'power3.inOut',
          },
          0.85
        );
      }
    });

    return () => ctx.revert();
  }, [onComplete]);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      data-testid="preloader"
      aria-label="Loading Shoelada studio"
      className="fixed inset-0 z-[100] bg-[#121212] text-white flex flex-col items-center justify-center select-none"
    >
      <span
        ref={wordRef}
        className="font-display font-bold uppercase text-[22px] sm:text-[28px] tracking-[0.42em] pl-[0.42em]"
      >
        SHOELADA
      </span>
      <div className="mt-5 w-32 h-[1px] bg-white/15 overflow-hidden">
        <div
          ref={barRef}
          className="w-full h-full bg-white origin-left"
        />
      </div>
    </div>
  );
}
