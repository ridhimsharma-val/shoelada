import gsap from 'gsap';
import { LayoutGrid, ShoppingBag } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { ShoeladaLogo } from './ShoeladaLogo';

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
      {/* Left: Dynamic circular Hindi "शू" monogram */}
      <button
        type="button"
        onClick={() => {
          closeDetail();
          setActiveIndex(0);
        }}
        aria-label="शू — Home"
        data-testid="navbar-home-btn"
        className="pointer-events-auto group inline-flex items-center rounded-full cursor-pointer hover:scale-105 active:scale-[0.985] transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        <ShoeladaLogo />
      </button>

      {/* Right: Collection overlay trigger + ShoppingBag icon with item-count badge */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={toggleCollection}
          aria-label="Open collection overlay"
          aria-expanded={isCollectionOpen}
          data-testid="navbar-collection-btn"
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[12px] font-medium tracking-[0.04em] text-[#141414] hover:bg-[var(--accent-soft)] active:scale-[0.985] theme-transition transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Collection</span>
        </button>

        <button
          type="button"
          onClick={toggleBag}
          aria-label={`Open shopping bag with ${bagCount} items`}
          data-testid="navbar-bag-btn"
          className="relative p-2.5 -mr-2 rounded-full text-[#141414] hover:bg-[var(--accent-soft)] active:scale-[0.985] theme-transition transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.75} />
          {bagCount > 0 && (
            <span
              ref={badgeRef}
              data-testid="bag-count-badge"
              className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] theme-transition flex items-center justify-center font-mono-tech text-[11px] font-medium leading-none tabular-nums shadow-xs"
            >
              {bagCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
