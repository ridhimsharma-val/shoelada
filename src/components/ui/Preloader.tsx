import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';

interface PreloaderProps {
  onComplete?: () => void;
}

export function Preloader({ onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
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
          { opacity: 0, letterSpacing: '0.54em', y: 8 },
          {
            opacity: 1,
            letterSpacing: '0.42em',
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
          },
          0
        );
      }

      if (containerRef.current) {
        tl.to(
          containerRef.current,
          {
            yPercent: -100,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.inOut',
          },
          0.65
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
      className="fixed inset-0 z-[100] bg-[#121212] text-white flex items-center justify-center select-none"
    >
      <span
        ref={wordRef}
        className="font-display font-bold uppercase text-xl sm:text-2xl tracking-[0.42em] pl-[0.42em]"
      >
        SHOELADA
      </span>
    </div>
  );
}
