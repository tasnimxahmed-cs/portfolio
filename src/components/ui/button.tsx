import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// DESIGN.md §4 Button: pill, min-height 44px, 0 20px padding, 15px/600.
// Use `buttonVariants` directly on <a>/<Link> for navigation.
const variants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border",
    "min-h-11 px-5 text-small font-semibold whitespace-nowrap select-none no-underline",
    "transition-[color,background-color,border-color,box-shadow,filter,scale] duration-150 ease-out",
    "active:scale-[0.97] active:duration-100 disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // §9.8: primary brightens and a 4px ring in its channel color at 20% fades in.
        primary:
          "border-transparent bg-ch1 text-on-ch1 hover:text-on-ch1 hover:no-underline hover:brightness-110 light:hover:brightness-90 hover:ring-4 hover:ring-ch1/20 focus-visible:brightness-110 focus-visible:ring-4 focus-visible:ring-ch1/20",
        // §9.8: secondary's border goes to the page's channel color.
        secondary:
          "border-border-strong text-text hover:border-(--glow) hover:text-text hover:no-underline focus-visible:border-(--glow)",
        outline: "border-ch1 text-ch1 hover:bg-ch1 hover:text-on-ch1 hover:no-underline",
        ch2: "border-transparent bg-ch2 text-on-ch2 hover:text-on-ch2 hover:no-underline hover:brightness-110 light:hover:brightness-90 hover:ring-4 hover:ring-ch2/20 focus-visible:brightness-110 focus-visible:ring-4 focus-visible:ring-ch2/20",
        toggle:
          "font-mono text-label font-normal uppercase tracking-[0.08em] px-3.5 border-border-strong bg-transparent text-muted hover:border-text-2 hover:text-text aria-pressed:text-ch1 aria-pressed:border-ch1",
        quiet:
          "font-mono text-label font-normal uppercase tracking-[0.08em] px-3.5 border-border-strong bg-surface text-text hover:border-text-2",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

/** Class names for a DESIGN.md button; conflicts resolve in favour of the variant. */
export function buttonVariants(props?: VariantProps<typeof variants>, className?: string) {
  return cn(variants(props), className);
}

export function Button({
  className,
  variant,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof variants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={buttonVariants({ variant }, typeof className === "string" ? className : undefined)}
      {...props}
    />
  );
}
