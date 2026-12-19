import { Search, ShoppingBag } from 'lucide-react';

interface TopBarProps {
  bagCount: number;
  onOpenMenu: () => void;
  onOpenSearch: () => void;
  onOpenBag: () => void;
  onResetHome: () => void;
}

export function TopBar({
  bagCount,
  onOpenMenu,
  onOpenSearch,
  onOpenBag,
  onResetHome,
}: TopBarProps) {
  return (
    <header className="relative z-30 w-full px-5 sm:px-8 lg:px-12 pt-4 sm:pt-6 pb-2 flex items-center justify-between">
      {/* Left: Hamburger menu trigger */}
      <div className="flex items-center w-24">
        <button
          type="button"
          onClick={onOpenMenu}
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
        onClick={onResetHome}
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
          {/* Minimalist architectural arch & precision sole baseline emblem */}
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
          onClick={onOpenSearch}
          aria-label="Search silhouettes"
          className="p-2.5 rounded-full text-[#111111] hover:bg-black/[0.045] active:scale-95 transition-all cursor-pointer"
        >
          <Search className="w-[18px] h-[18px]" strokeWidth={1.65} />
        </button>

        <button
          type="button"
          onClick={onOpenBag}
          aria-label={`Shopping bag with ${bagCount} items`}
          className="relative -mr-1.5 p-2.5 rounded-full text-[#111111] hover:bg-black/[0.045] active:scale-95 transition-all cursor-pointer"
        >
          <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.65} />
          <span
            data-testid="bag-count-badge"
            className={`absolute top-1 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center font-mono text-[10px] font-medium leading-none tabular-nums transition-all duration-200 ${
              bagCount > 0
                ? 'bg-[#111111] text-white scale-100 shadow-xs'
                : 'bg-[#E5E3DD] text-[#555450] scale-95'
            }`}
          >
            {bagCount}
          </span>
        </button>
      </div>
    </header>
  );
}
