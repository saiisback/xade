import type { Config } from "tailwindcss";
import { color, motion, radius, shadow, space, typography } from "./tokens";

const preset: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        canvas: color.bg.canvas,
        card: color.bg.card,
        ink: {
          900: color.ink[900],
          600: color.ink[600],
          400: color.ink[400],
        },
        pastel: {
          mint: color.pastel.mint,
          lilac: color.pastel.lilac,
          sky: color.pastel.sky,
          peach: color.pastel.peach,
          butter: color.pastel.butter,
          blush: color.pastel.blush,
        },
        cta: {
          DEFAULT: color.cta.primary,
          ink: color.cta.primaryText,
        },
        success: color.semantic.success,
        warning: color.semantic.warning,
        danger: color.semantic.danger,
        highlight: color.semantic.highlight,
      },
      borderRadius: {
        sm: radius.sm,
        md: radius.md,
        lg: radius.lg,
        pill: radius.pill,
      },
      borderWidth: {
        hair: "1px",
        brut: "1.5px",
        boldb: "2px",
      },
      boxShadow: {
        "brut-sm": shadow.sm,
        "brut-md": shadow.md,
        "brut-lg": shadow.lg,
      },
      spacing: {
        "t-1": space[1],
        "t-2": space[2],
        "t-3": space[3],
        "t-4": space[4],
        "t-5": space[5],
        "t-6": space[6],
        "t-7": space[7],
        "t-8": space[8],
      },
      fontFamily: {
        display: typography.display.family.split(", "),
        sans: typography.body.family.split(", "),
        mono: typography.mono.family.split(", "),
      },
      letterSpacing: {
        display: typography.display.tracking,
      },
      transitionTimingFunction: {
        squish: motion.ease,
      },
      transitionDuration: {
        micro: motion.duration.micro.replace("ms", ""),
        default: motion.duration.default.replace("ms", ""),
        enter: motion.duration.enter.replace("ms", ""),
      },
    },
  },
};

export default preset;
