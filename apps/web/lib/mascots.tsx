import type { SVGProps } from "react";

/**
 * Placeholder mascot set — geometric Soft-Brutalist glyphs rendered as inline
 * SVG with 1.5px black strokes matching the UI chrome. Replace with commissioned
 * illustration set in Phase 1 (see PRD §2, illustration system).
 */
export type MascotId = "shard" | "orb" | "brick" | "spark" | "wedge" | "halo";

export const MASCOT_IDS: MascotId[] = ["shard", "orb", "brick", "spark", "wedge", "halo"];

const base = {
  stroke: "#0E0E12",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Shard(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#E0F7F1" {...base} {...p}>
      <polygon points="32,6 58,32 32,58 6,32" />
      <circle cx="26" cy="28" r="2.2" fill="#0E0E12" />
      <circle cx="38" cy="28" r="2.2" fill="#0E0E12" />
      <path d="M24 40 Q32 46 40 40" fill="none" />
    </svg>
  );
}

function Orb(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#E8E1FF" {...base} {...p}>
      <circle cx="32" cy="32" r="24" />
      <circle cx="25" cy="28" r="2.4" fill="#0E0E12" />
      <circle cx="39" cy="28" r="2.4" fill="#0E0E12" />
      <path d="M22 42 Q32 36 42 42" fill="none" />
    </svg>
  );
}

function Brick(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#FFE4D2" {...base} {...p}>
      <rect x="8" y="14" width="48" height="36" rx="4" />
      <circle cx="24" cy="30" r="2.4" fill="#0E0E12" />
      <circle cx="40" cy="30" r="2.4" fill="#0E0E12" />
      <path d="M22 42 L42 42" fill="none" />
    </svg>
  );
}

function Spark(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#FFF4C2" {...base} {...p}>
      <path d="M32 6 L40 26 L58 28 L44 40 L48 58 L32 48 L16 58 L20 40 L6 28 L24 26 Z" />
      <circle cx="27" cy="32" r="1.8" fill="#0E0E12" />
      <circle cx="37" cy="32" r="1.8" fill="#0E0E12" />
    </svg>
  );
}

function Wedge(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#FFD9E4" {...base} {...p}>
      <path d="M8 52 L32 10 L56 52 Z" />
      <circle cx="27" cy="38" r="2.2" fill="#0E0E12" />
      <circle cx="37" cy="38" r="2.2" fill="#0E0E12" />
      <path d="M25 46 Q32 50 39 46" fill="none" />
    </svg>
  );
}

function Halo(p: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="#DDF2FF" {...base} {...p}>
      <circle cx="32" cy="36" r="20" />
      <ellipse cx="32" cy="14" rx="20" ry="4" fill="none" />
      <circle cx="26" cy="34" r="2.2" fill="#0E0E12" />
      <circle cx="38" cy="34" r="2.2" fill="#0E0E12" />
      <path d="M26 44 Q32 48 38 44" fill="none" />
    </svg>
  );
}

export const MASCOTS: Record<MascotId, (props: SVGProps<SVGSVGElement>) => React.ReactElement> = {
  shard: Shard,
  orb: Orb,
  brick: Brick,
  spark: Spark,
  wedge: Wedge,
  halo: Halo,
};

export function Mascot({ id, ...rest }: { id: MascotId } & SVGProps<SVGSVGElement>) {
  const Comp = MASCOTS[id] ?? MASCOTS.shard;
  return <Comp {...rest} />;
}
