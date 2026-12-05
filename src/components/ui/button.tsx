import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// DESIGN.md §4 Button: pill, min-height 44px, 0 20px padding, 15px/600.
// Use `buttonVariants` directly on <a>/<Link> for navigation.
export const buttonVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent",
    "min-h-11 px-5 text-small font-semibold whitespace-nowrap select-none no-underline",
    "transition-[color,background-color,border-color,transform] duration-150 ease-out-quart",
    "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-ch1 text-on-ch1 hover:-translate-y-px hover:text-on-ch1 hover:no-underline hover:brightness-110 light:hover:brightness-90",
        secondary:
          "border-border-strong text-text hover:border-text-2 hover:text-text hover:no-underline",
        outline: "border-ch1 text-ch1 hover:bg-ch1 hover:text-on-ch1 hover:no-underline",
        ch2: "bg-ch2 text-on-ch2 hover:-translate-y-px hover:text-on-ch2 hover:no-underline hover:brightness-110 light:hover:brightness-90",
        toggle:
          "label px-3.5 font-normal border-border-strong bg-transparent text-muted hover:border-text-2 hover:text-text aria-pressed:text-ch1 aria-pressed:border-ch1",
        quiet:
          "label px-3.5 font-normal border-border-strong bg-surface text-text hover:border-text-2",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export function Button({
  className,
  variant,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  );
}
