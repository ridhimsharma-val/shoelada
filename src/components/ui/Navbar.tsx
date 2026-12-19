import { ArrowRight, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { SNEAKERS } from '../../data/sneakers';
import { useStore } from '../../store/useStore';

export function Navbar() {
  const bag = useStore((s) => s.bag);
  const activeIndex = useStore((s) => s.activeIndex);
  const wishlist = useStore((s) => s.wishlist);
  const isMenuOpen = useStore((s) => s.isMenuOpen);
  const isSearchOpen = useStore((s) => s.isSearchOpen);

  const setActiveIndex = useStore((s) => s.setActiveIndex);
  const setViewMode = useStore((s) => s.setViewMode);
  const setMenuOpen = useStore((s) => s.setMenuOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const setSizeModalOpen = useStore((s) => s.setSizeModalOpen);

  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = Object.values(wishlist).filter(Boolean).length;

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  const q = query.trim().toLowerCase();
  const filtered = SNEAKERS.map((shoe, idx) => ({ shoe, idx })).filter(
    ({ shoe }) => {
      if (!q) return true;
      return (
        shoe.wordmark.toLowerCase().includes(q) ||
        shoe.modelName.toLowerCase().includes(q) ||
        shoe.sku.toLowerCase().includes(q) ||
        shoe.colorway.toLowerCase().includes(q) ||
        shoe.description.toLowerCase().includes(q)
      );
    }
  );

  return (
    <>
      <header className="relative z-30 w-full px-5 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-2 flex items-center justify-between">
        {/* Left: Hamburger menu trigger */}
        <div className="flex items-center w-24">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            className="group relative -ml-2 p-2.5 rounded-full hover:bg-black/[0.045] active:scale-95 transition-all cursor-pointer"
          >
            <span className="flex flex-col gap-[4.5px] w-[19px]">
              <span className="block h-[1.5px] w-full bg-[#111111] transition-transform duration-200 group-hover:translate-x-[1px]" />
              <span className="block h-[1.5px] w-[14px] bg-[#111111] transition-all duration-200 group-hover:w-full" />
              <span className="block h-[1.5px] w-full bg-[#111111] transition-transform duration-200 group-hover:-translate-x-[1px]" />
            </span>
          </button>
        </div>

        {/* Center: Brand emblem + lowercase wordmark */}
        <button
          type="button"
          onClick={() => {
            setViewMode('stage');
            setActiveIndex(0);
          }}
          aria-label="shoelada home"
          className="group flex items-center gap-2.5 py-1 px-2 rounded-full hover:opacity-80 transition-opacity cursor-pointer"
        >
          <svg
            width="24"
            height="16"
            viewBox="0 0 24 16"
            fill="none"
            aria-hidden="true"
            className="text-[#111111] shrink-0"
          >
            <path
              d="M2 12.25H22"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M3.5 12.25C3.5 7.4 7.1 3.75 11.75 3.75C15.8 3.75 18.6 6.4 20.5 10.2"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="12" cy="12.25" r="1.35" fill="#D92D20" />
          </svg>
          <span className="font-display font-extrabold lowercase tracking-[-0.045em] text-[20px] sm:text-[22px] leading-none text-[#111111]">
            shoelada
          </span>
        </button>

        {/* Right: Search icon + Shopping Bag icon with live item-count badge */}
        <div className="flex items-center justify-end gap-1 sm:gap-2 w-24">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search silhouettes"
            className="p-2.5 rounded-full text-[#111111] hover:bg-black/[0.045] active:scale-95 transition-all cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            aria-label={`Shopping bag with ${bagCount} items`}
            className="relative -mr-1.5 p-2.5 rounded-full text-[#111111] hover:bg-black/[0.045] active:scale-95 transition-all cursor-pointer"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
            <motion.span
              key={bagCount}
              initial={{ scale: 0.78 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 520, damping: 24 }}
              data-testid="bag-count-badge"
              className={`absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center font-mono text-[10px] font-medium leading-none tabular-nums transition-colors duration-200 ${
                bagCount > 0
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-[#E5E3DD] text-[#555450]'
              }`}
            >
              {bagCount}
            </motion.span>
          </button>
        </div>
      </header>

      {/* Slide-over Navigation Menu Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shoelada navigation menu"
            className="fixed inset-0 z-50 flex"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 w-full max-w-[360px] h-full bg-[#F6F5F2] border-r border-black/[0.08] p-6 sm:p-8 flex flex-col justify-between shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-black/[0.08]">
                  <span className="font-display font-extrabold lowercase tracking-[-0.045em] text-[22px]">
                    shoelada
                  </span>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-9 h-9 rounded-full hover:bg-black/[0.05] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#6B6A66] mb-3">
                    Flagship Silhouettes
                  </p>
                  <nav className="space-y-1.5">
                    {SNEAKERS.map((shoe, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={shoe.id}
                          type="button"
                          onClick={() => {
                            setActiveIndex(idx);
                            setViewMode('stage');
                            setMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-white shadow-xs border border-black/[0.08]'
                              : 'hover:bg-black/[0.04]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[10.5px] text-[#6B6A66]">
                              {shoe.number}
                            </span>
                            <div>
                              <div className="font-display font-bold text-[15px] text-[#111111]">
                                {shoe.modelName}
                              </div>
                              <div className="text-[11px] text-[#6B6A66]">
                                {shoe.colorway}
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-[12px] text-[#111111]">
                            ${shoe.price}
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="mt-8 pt-6 border-t border-black/[0.08] space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('grid');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between py-2 text-[14px] font-medium text-[#111111] hover:opacity-70 cursor-pointer"
                  >
                    <span>Studio Archive Grid</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setSizeModalOpen(true);
                    }}
                    className="w-full flex items-center justify-between py-2 text-[14px] font-medium text-[#111111] hover:opacity-70 cursor-pointer"
                  >
                    <span>Last &amp; Size Calibration</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <div className="flex items-center justify-between py-2 text-[13px] text-[#6B6A66]">
                    <span>Saved Silhouettes</span>
                    <span className="font-mono text-[#111111]">
                      {wishlistCount}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-black/[0.08] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-[#6B6A66]">
                <span>Atelier · Marche &amp; Porto</span>
                <span>Edition 2026</span>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search silhouettes"
            className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/25 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="relative z-10 w-full max-w-[540px] rounded-2xl bg-white shadow-2xl border border-black/[0.08] overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.07]">
                <Search className="w-4 h-4 text-[#6B6A66] shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setSearchOpen(false);
                    if (e.key === 'Enter' && filtered.length > 0) {
                      setActiveIndex(filtered[0].idx);
                      setViewMode('stage');
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search by model, SKU, or material (e.g. Luxe Low, Suede, SLD-04)..."
                  className="w-full bg-transparent text-[14px] text-[#111111] placeholder:text-[#6B6A66]/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 rounded-full hover:bg-black/[0.05] cursor-pointer"
                >
                  <X className="w-4 h-4 text-[#6B6A66]" />
                </button>
              </div>

              <div className="max-h-[340px] overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <div className="py-10 text-center text-[13px] text-[#6B6A66]">
                    No matching shoelada silhouettes found for “{query}”.
                  </div>
                ) : (
                  filtered.map(({ shoe, idx }) => (
                    <button
                      key={shoe.id}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setViewMode('stage');
                        setSearchOpen(false);
                      }}
                      className="w-full flex items-center gap-3.5 p-2.5 rounded-xl hover:bg-[#F6F5F2] transition-colors text-left cursor-pointer"
                    >
                      <div className="w-16 h-11 rounded-lg bg-[#F6F5F2] border border-black/[0.05] p-1 flex items-center justify-center shrink-0">
                        <img
                          src={shoe.image}
                          alt={shoe.modelName}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-[14px] text-[#111111]">
                            {shoe.modelName}
                          </span>
                          <span className="font-mono text-[10px] text-[#6B6A66]">
                            {shoe.sku}
                          </span>
                        </div>
                        <p className="text-[11.5px] text-[#6B6A66] truncate">
                          {shoe.colorway} · {shoe.sizeRange}
                        </p>
                      </div>
                      <span className="font-mono text-[13px] font-medium text-[#111111]">
                        ${shoe.price}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
