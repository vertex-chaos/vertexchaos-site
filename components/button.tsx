import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "border border-brand/30 bg-btn text-btn-fg hover:border-brand/50 hover:bg-btn-hover",
        secondary: "border border-line bg-surface-2 text-fg hover:border-line-strong hover:bg-[#262626]",
        ghost: "text-fg-muted hover:text-fg",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-[15px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & VariantProps<typeof buttonStyles>;

/** Anchor styled as a button. All navigation on this site is plain links (works without JS). */
export function ButtonLink({ className, variant, size, ...props }: LinkProps) {
  return <a className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
