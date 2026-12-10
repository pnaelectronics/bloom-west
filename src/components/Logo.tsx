export function Logo({ inverted = false }: { inverted?: boolean }) {
  const tone = inverted ? "text-paper" : "text-ink";
  return (
    <span className={`inline-flex items-center gap-2.5 ${inverted ? "text-paper" : "text-pine"}`}>
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <path d="M5 23.5h24" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path d="M11 23.5a6 6 0 0 1 12 0Z" fill="currentColor" />
        <circle cx="24.5" cy="12" r="2.15" fill="currentColor" />
        <path d="M24.5 14.2v5.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
      <span className={`leading-none ${tone}`}>
        <span className="font-serif text-[1.45rem] italic tracking-tight">Bloom</span>
        <span className="ml-1.5 align-middle font-sans text-[0.78rem] font-semibold uppercase tracking-[0.2em]">West</span>
      </span>
    </span>
  );
}
