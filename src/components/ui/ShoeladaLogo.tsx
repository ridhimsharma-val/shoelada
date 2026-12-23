export interface ShoeladaLogoProps {
  variant?: 'badge' | 'wordmark';
  className?: string;
}

export function ShoeladaLogo({
  variant = 'badge',
  className = '',
}: ShoeladaLogoProps) {
  if (variant === 'wordmark') {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        <span
          aria-hidden="true"
          data-testid="shoelada-logo-dot"
          className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 theme-transition"
        />
        <span
          data-testid="shoelada-logo-wordmark"
          className="font-hindi text-[28px] font-extrabold leading-[1.3] text-[#141414]"
        >
          शू
        </span>
      </span>
    );
  }

  return (
    <span
      data-testid="shoelada-logo-icon"
      className={`w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0 theme-transition ${className}`}
    >
      <span className="font-hindi text-[17px] font-extrabold leading-[1.3] pt-[1px] pb-[2px]">
        शू
      </span>
    </span>
  );
}
