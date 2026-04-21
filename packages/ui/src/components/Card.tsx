import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../cn";

/**
 * Soft-Brutalist card.
 * 1.5px black border + hard-offset block shadow, medium radius,
 * optional pastel background-color slot. Honors the "one pastel per card" rule
 * by requiring a single `tone` — mixing is explicitly not supported.
 */
const card = cva(
  ["border-brut border-ink-900", "rounded-md", "transition-all duration-default ease-squish"],
  {
    variants: {
      tone: {
        white: "bg-card",
        mint: "bg-pastel-mint",
        lilac: "bg-pastel-lilac",
        sky: "bg-pastel-sky",
        peach: "bg-pastel-peach",
        butter: "bg-pastel-butter",
        blush: "bg-pastel-blush",
      },
      elevation: {
        flat: "shadow-none",
        sm: "shadow-brut-sm",
        md: "shadow-brut-md",
        lg: "shadow-brut-lg",
      },
      padding: {
        none: "p-0",
        sm: "p-4",
        md: "p-5",
        lg: "p-7",
      },
      interactive: {
        true: [
          "cursor-pointer",
          "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-lg",
          "active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        ],
        false: "",
      },
    },
    defaultVariants: {
      tone: "white",
      elevation: "md",
      padding: "md",
      interactive: false,
    },
  },
);

export interface CardProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof card> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, tone, elevation, padding, interactive, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(card({ tone, elevation, padding, interactive }), className)}
      {...props}
    />
  ),
);

Card.displayName = "Card";

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mb-3 flex items-start justify-between", className)} {...props} />
  ),
);
CardHeader.displayName = "CardHeader";

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("font-display text-2xl tracking-display text-ink-900", className)}
      {...props}
    />
  ),
);
CardTitle.displayName = "CardTitle";

export const CardBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("text-ink-600 text-base leading-normal", className)} {...props} />
  ),
);
CardBody.displayName = "CardBody";

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("mt-4 flex items-center justify-between gap-3", className)} {...props} />
  ),
);
CardFooter.displayName = "CardFooter";
