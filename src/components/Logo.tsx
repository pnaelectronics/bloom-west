import { brand } from "@/config/brand";

export function Logo({ inverted = false }: { inverted?: boolean }) {
  const tone = inverted ? "text-paper" : "text-ink";
  return (
    <span className={`inline-flex items-center gap-2 ${inverted ? "text-paper" : "text-pine"}`}>
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path
          d="M16 24.5c.2-3.6 2.4-5.2 3.8-7.4 1.2-1.8 1.4-3.6.2-5.1-1.1-1.3-2.8-.8-3.9.8-1-1.6-2.8-2.1-4-.8-1.2 1.5-1 3.2.2 5.1 1.4 2.2 3.6 3.8 3.7 7.4Z"
          fill="currentColor"
        />
      </svg>
      <span className={`font-serif text-[1.45rem] leading-none tracking-tight ${tone}`}>
        {brand.name.split(" ")[0]} <span className="italic">{brand.name.split(" ").slice(1).join(" ")}</span>
      </span>
    </span>
  );
}
