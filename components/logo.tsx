import { site } from "@/lib/site";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="shrink-0">
        <path d="M2 3h5l3 7 3-7h5l-8 14z" fill="var(--color-brand)" />
      </svg>
      <span className="font-mono text-[15px] font-medium tracking-tight text-fg">{site.brand}</span>
    </span>
  );
}
