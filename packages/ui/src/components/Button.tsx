import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../cn";

/**
 * Soft-Brutalist button primitive.
 *
 * Variants:
 *  - primary: deep-navy fill, white text, block shadow.
 *  - ghost:   transparent, black border.
 *  - pastel:  pastel fill with black border.
 *
 * On press, the element translates +2px/+2px and the block shadow collapses —
 * a physical "squish" that is core to the design language.
 */
const button = cva(
  [
    "inline-flex items-center justify-center gap-2",
    "font-sans font-semibold",
    "border-brut border-ink-900",
    "rounded-pill",
    "transition-all duration-micro ease-squish",
    "select-none",
    "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-pastel-sky",
  ],
  {
    variants: {
      variant: {
        primary: [
          "bg-cta text-cta-ink",
          "shadow-brut-sm",
          "hover:shadow-brut-md hover:-translate-x-0.5 hover:-translate-y-0.5",
          "active:shadow-none active:translate-x-0.5 active:translate-y-0.5",
        ],
        ghost: [
          "bg-transparent text-ink-900",
          "shadow-none",
          "hover:bg-pastel-sky",
          "active:translate-x-0.5 active:translate-y-0.5",
        ],
        pastel: [
          "bg-pastel-butter text-ink-900",
          "shadow-brut-sm",
          "hover:shadow-brut-md hover:-translate-x-0.5 hover:-translate-y-0.5",
          "active:shadow-none active:translate-x-0.5 active:translate-y-0.5",
        ],
      },
      size: {
        sm: "h-9 px-4 text-sm",
        md: "h-11 px-5 text-base",
        lg: "h-14 px-7 text-lg",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof button> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(button({ variant, size }), className)} {...props} />
  ),
);

Button.displayName = "Button";
