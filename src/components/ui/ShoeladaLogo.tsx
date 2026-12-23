interface ShoeladaLogoProps {
  showSubtext?: boolean;
  className?: string;
}

export function ShoeladaLogo({
  showSubtext = false,
  className = '',
}: ShoeladaLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        aria-hidden="true"
        data-testid="shoelada-logo-icon"
        className="w-8 h-8 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0 theme-transition"
      >
        <span className="font-hindi text-[13px] font-bold leading-[1.2] pt-[1px]">
          जू
        </span>
      </span>

      <span className="flex flex-col items-start">
        <span
          data-testid="shoelada-logo-wordmark"
          className="font-hindi text-[22px] font-extrabold leading-[1.25] tracking-normal text-[#141414]"
        >
          जूता
        </span>
        {showSubtext && (
          <span className="font-display text-[9px] font-bold uppercase tracking-[0.22em] text-black/50 leading-tight -mt-0.5">
            SHOELADA
          </span>
        )}
      </span>
    </span>
  );
}
