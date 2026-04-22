"use client";

import { cn } from "@xade/ui";
import { useState, type ReactNode } from "react";
import { CATEGORIES, type GameCategory } from "@/lib/games";

type Props = {
  children: (category: GameCategory | null) => ReactNode;
};

export function GamesFilter({ children }: Props) {
  const [active, setActive] = useState<GameCategory | null>(null);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <FilterPill active={active === null} onClick={() => setActive(null)}>
          All
        </FilterPill>
        {CATEGORIES.map((cat) => (
          <FilterPill key={cat} active={active === cat} onClick={() => setActive(cat)}>
            {cat}
          </FilterPill>
        ))}
      </div>
      {children(active)}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center rounded-pill border-brut border-ink-900 px-4 font-sans text-sm font-semibold transition-all duration-micro ease-squish",
        active
          ? "bg-ink-900 text-cta-ink shadow-brut-sm"
          : "bg-card text-ink-900 hover:bg-pastel-sky",
      )}
    >
      {children}
    </button>
  );
}
