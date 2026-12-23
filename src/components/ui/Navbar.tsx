import gsap from 'gsap';
import { LayoutGrid, ShoppingBag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';

export function Navbar() {
  const bag = useStore((s) => s.bag);
  const viewMode = useStore((s) => s.viewMode);
  const isCollectionOpen = useStore((s) => s.isCollectionOpen);
  const closeDetail = useStore((s) => s.closeDetail);
  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const toggleBag = useStore((s) => s.toggleBag);
  const toggleCollection = useStore((s) => s.toggleCollection);

  const badgeRef = useRef<HTMLSpanElement>(null);
  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const prevCountRef = useRef(bagCount);

  useEffect(() => {
    const prev = prevCountRef.current;
    prevCountRef.current = bagCount;

    if (bagCount > 0 && bagCount !== prev && badgeRef.current) {
      gsap
        .timeline({ overwrite: 'auto' })
        .fromTo(
          badgeRef.current,
          { scale: 1 },
          { scale: 1.35, duration: 0.16, ease: 'power2.out' }
        )
        .to(badgeRef.current, {
          scale: 1,
          duration: 0.22,
          ease: 'back.out(2)',
        });
    }
  }, [bagCount]);

  return (
    <header
      data-testid="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 py-5 sm:py-6 flex justify-between items-center pointer-events-none theme-transition ${
        viewMode === 'detail'
          ? 'bg-[color-mix(in_srgb,var(--bg-canvas)_85%,transparent)] backdrop-blur-md border-b border-black/5'
          : 'bg-transparent'
      }`}
    >
      {/* Left: Crisp geometric emblem + uppercase SHOELADA wordmark */}
      <button
        type="button"
        onClick={() => {
          closeDetail();
          setActiveIndex(0);
        }}
        aria-label="SHOELADA Home"
        className="pointer-events-auto group flex items-center gap-2.5 py-1 pr-2 cursor-pointer hover:opacity-75 transition-opacity"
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
        <span className="font-display font-extrabold uppercase tracking-[0.2em] text-[15px] sm:text-[16px] text-[#111111] leading-none">
          SHOELADA
        </span>
      </button>

      {/* Right: Collection overlay trigger + ShoppingBag icon with item-count badge */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleCollection}
          aria-label="Open collection overlay"
          aria-expanded={isCollectionOpen}
          data-testid="navbar-collection-btn"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#141414] hover:bg-[var(--accent-soft)] active:scale-95 theme-transition cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Collection</span>
        </button>

        <button
          type="button"
          onClick={toggleBag}
          aria-label={`Open shopping bag with ${bagCount} items`}
          data-testid="navbar-bag-btn"
          className="relative p-2.5 -mr-2 rounded-full text-[#141414] hover:bg-[var(--accent-soft)] active:scale-95 theme-transition cursor-pointer"
        >
          <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.75} />
          {bagCount > 0 && (
            <span
              ref={badgeRef}
              data-testid="bag-count-badge"
              className="absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] theme-transition flex items-center justify-center font-mono text-[10px] font-semibold leading-none tabular-nums shadow-xs"
            >
              {bagCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
