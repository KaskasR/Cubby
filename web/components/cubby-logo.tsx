/** The Cubby mark: a tilted cubby with a shelf of cards on top and a stack below. Drawn as SVG so it stays sharp on any background. */
export function CubbyMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <g transform="rotate(-6 32 32)">
        <rect x="6" y="5" width="50" height="55" rx="14" fill="currentColor" />
        <rect x="14" y="12" width="34" height="18" rx="5" fill="var(--logo-hole, var(--background))" />
        <rect x="14" y="35" width="34" height="18" rx="5" fill="var(--logo-hole, var(--background))" />
        <rect x="21" y="15.5" width="7" height="12" rx="1.5" fill="currentColor" transform="rotate(-10 24 21)" />
        <rect x="29.5" y="19.5" width="5" height="8" rx="1.2" fill="currentColor" />
        <rect x="20" y="39" width="20" height="4.5" rx="1.5" fill="currentColor" />
        <rect x="18" y="45.5" width="25" height="5" rx="1.5" fill="currentColor" />
      </g>
    </svg>
  );
}

export function CubbyLogo() {
  return (
    <span className="flex items-center gap-2 text-foreground">
      <CubbyMark className="size-9" />
      <span className="text-[26px] font-bold tracking-[-0.03em]">Cubby</span>
    </span>
  );
}
