import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { ButtonLink } from "./button";

type Props = Omit<React.ComponentProps<typeof ButtonLink>, "href" | "target" | "rel" | "children"> & {
  /** Show "Hire me" below md (the accessible name stays "Hire me on Upwork"). Keeps the header from overflowing at 200% text. */
  compact?: boolean;
};

/**
 * "Hire me on Upwork" call to action. A plain link to the profile:
 * no Upwork badge script or iframe (third-party code would break the CSP and leak visitor data).
 */
export function HireMe({ size = "sm", compact = false, ...props }: Props) {
  return (
    <ButtonLink href={site.links.upwork} target="_blank" rel="noopener noreferrer" size={size} {...props}>
      {compact ? (
        <span>
          Hire me<span className="max-md:sr-only"> on Upwork</span>
        </span>
      ) : (
        site.cta.label
      )}
      <ArrowUpRight size={16} aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </ButtonLink>
  );
}
