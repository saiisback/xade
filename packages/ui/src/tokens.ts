/**
 * Xade design tokens — "Soft Brutalism"
 * Source of truth. Mirrored into Tailwind preset + CSS variables.
 * Do not hand-tune values in components; consume these tokens.
 */

export const color = {
  bg: {
    canvas: "#F7F7F2",
    card: "#FFFFFF",
  },
  ink: {
    900: "#0E0E12",
    600: "#4B4B55",
    400: "#8A8A94",
  },
  pastel: {
    mint: "#E0F7F1",
    lilac: "#E8E1FF",
    sky: "#DDF2FF",
    peach: "#FFE4D2",
    butter: "#FFF4C2",
    blush: "#FFD9E4",
  },
  cta: {
    primary: "#1A1A2E",
    primaryText: "#FFFFFF",
  },
  semantic: {
    success: "#2BB673",
    warning: "#E7A93B",
    danger: "#E24C4C",
    highlight: "#8AB4FF",
  },
} as const;

export const radius = {
  sm: "8px",
  md: "14px",
  lg: "20px",
  pill: "999px",
} as const;

/** Hard-offset block shadows — NEVER use blur. */
export const shadow = {
  sm: "4px 4px 0 #0E0E12",
  md: "6px 6px 0 #0E0E12",
  lg: "8px 8px 0 #0E0E12",
  none: "0 0 0 transparent",
} as const;

export const stroke = {
  hairline: "1px",
  default: "1.5px",
  bold: "2px",
} as const;

export const space = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "28px",
  7: "40px",
  8: "64px",
} as const;

export const typography = {
  display: {
    family: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
    weight: 700,
    tracking: "-0.01em",
  },
  body: {
    family: "'Inter', ui-sans-serif, system-ui, sans-serif",
  },
  mono: {
    family: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
    weight: 500,
  },
} as const;

export const motion = {
  ease: "cubic-bezier(.2,.9,.3,1.2)",
  duration: {
    micro: "120ms",
    default: "220ms",
    enter: "380ms",
  },
} as const;

export type PastelToken = keyof typeof color.pastel;
