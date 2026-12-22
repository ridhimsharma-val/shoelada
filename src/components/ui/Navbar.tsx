import gsap from 'gsap';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

export function Navbar() {
  const bag = useStore((s) => s.bag);
  const backToCollection = useStore((s) => s.backToCollection);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setBagOpen = useStore((s) => s.setBagOpen);

  const badgeRef = useRef<HTMLSpanElement>(null);
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (bagCount > 0 && badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 0.45 },
        { scale: 1, duration: 0.35, ease: 'back.out(2.2)', overwrite: 'auto' }
      );
    }
  }, [bagCount]);

  return (
    <header className="relative z-40 w-full px-5 sm:px-10 lg:px-14 pt-5 sm:pt-7 pb-3 flex items-center justify-between bg-transparent">
      {/* Left: SHOELADA mark */}
      <button
        type="button"
        onClick={() => {
          backToCollection();
          setActiveIndex(0);
        }}
        aria-label="SHOELADA Home"
        className="group flex items-center gap-2.5 py-1 pr-2 cursor-pointer hover:opacity-75 transition-opacity"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <defs>
            <mask id="nav-shoelada-mark">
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
            fill="#111111"
            mask="url(#nav-shoelada-mark)"
          />
        </svg>
        <span className="font-display font-extrabold uppercase tracking-[0.18em] text-[15px] sm:text-[16px] text-[#111111] leading-none">
          SHOELADA
        </span>
      </button>

      {/* Right: Shopping bag icon with live count badge */}
      <button
        type="button"
        onClick={() => setBagOpen(true)}
        aria-label={`Open shopping bag with ${bagCount} items`}
        data-testid="navbar-bag-btn"
        className="relative p-2.5 -mr-2 rounded-full text-[#111111] hover:bg-black/[0.05] active:scale-95 transition-all cursor-pointer"
      >
        <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.75} />
        {bagCount > 0 && (
          <span
            ref={badgeRef}
            data-testid="bag-count-badge"
            className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#111111] text-white flex items-center justify-center font-mono text-[10px] font-semibold leading-none tabular-nums shadow-xs"
          >
            {bagCount}
          </span>
        )}
      </button>
    </header>
  );
}
