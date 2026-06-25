export function TournamentPill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`tournament-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] sm:text-[11px] font-black uppercase tracking-[0.14em] sm:tracking-[0.18em] ${className}`}>
      {children}
    </span>
  );
}

export function HostRibbon() {
  return (
    <div className="host-ribbon flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-black uppercase tracking-[0.15em] sm:tracking-[0.22em] text-white/90">
      <span className="inline-flex items-center gap-1.5"><span className="fi fi-us wc-flag" /> United States</span>
      <span className="text-amber-400/60">&#9670;</span>
      <span className="inline-flex items-center gap-1.5"><span className="fi fi-mx wc-flag" /> México</span>
      <span className="text-amber-400/60">&#9670;</span>
      <span className="inline-flex items-center gap-1.5"><span className="fi fi-ca wc-flag" /> Canada</span>
    </div>
  );
}

export function WorldCupMark({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClass = size === "lg" ? "h-14 w-14 text-2xl sm:h-16 sm:w-16 sm:text-3xl" : size === "sm" ? "h-8 w-8 text-base sm:h-9 sm:w-9 sm:text-lg" : "h-10 w-10 text-xl sm:h-12 sm:w-12 sm:text-2xl";
  return (
    <span className={`wc-mark ${sizeClass} inline-flex shrink-0 items-center justify-center rounded-2xl font-black`}>
      26
    </span>
  );
}

export function SectionTitle({ eyebrow, title }: { eyebrow?: string; title: string }) {
  return (
    <div className="mb-4 animate-rise">
      {eyebrow && <div className="mb-1 text-[10px] font-black uppercase tracking-[0.28em] text-amber-400">{eyebrow}</div>}
      <h2 className="wc-display flex items-center gap-2 text-2xl font-black uppercase text-white sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}
