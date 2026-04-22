"use client";

import { cn } from "@xade/ui";
import { useState } from "react";
import type { Game } from "@/lib/games";

export function LeaderboardGameSwitch({ games }: { games: Game[] }) {
  const [active, setActive] = useState<string>("all");

  return (
    <div className="mb-8 -mx-5 overflow-x-auto px-5">
      <div className="flex min-w-max gap-2">
        <Pill active={active === "all"} onClick={() => setActive("all")}>
          All games
        </Pill>
        {games.map((g) => (
          <Pill
            key={g.slug}
            active={active === g.slug}
            onClick={() => setActive(g.slug)}
            disabled={g.status === "soon"}
          >
            {g.title}
          </Pill>
        ))}
      </div>
    </div>
  );
}

function Pill({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-9 shrink-0 items-center rounded-pill border-brut border-ink-900 px-4 font-sans text-sm font-semibold transition-all duration-micro ease-squish",
        "disabled:opacity-40 disabled:cursor-not-allowed",
        active
          ? "bg-ink-900 text-cta-ink shadow-brut-sm"
          : "bg-card text-ink-900 hover:bg-pastel-lilac",
      )}
    >
      {children}
    </button>
  );
}
