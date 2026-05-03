"use client";

import { Card, CardFooter, CardHeader, CardTitle, cn } from "@xade/ui";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CATEGORIES, type Game, type GameCategory } from "@/lib/games";

type Props = {
  games: Game[];
};

export function GamesFilter({ games }: Props) {
  const [active, setActive] = useState<GameCategory | null>(null);
  const list = active ? games.filter((g) => g.tag === active) : games;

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
      <div className="grid grid-cols-2 gap-4">
        {list.map((g) => (
          <Link key={g.slug} href={`/games/${g.slug}`} className="block">
            <Card
              tone={g.tone}
              elevation="sm"
              padding="md"
              interactive
              className="aspect-[4/5] flex flex-col relative overflow-hidden"
            >
              {g.art && (
                <Image
                  src={g.art}
                  alt=""
                  aria-hidden
                  fill
                  sizes="(max-width: 480px) 40vw, 200px"
                  className="pointer-events-none select-none object-cover"
                />
              )}
              <CardHeader className="relative z-10">
                <span className="inline-flex h-6 items-center rounded-pill border-brut border-ink-900 bg-card px-2.5 font-mono text-[10px] uppercase tracking-wider">
                  {g.tag}
                </span>
                {g.status === "soon" && (
                  <span className="inline-flex h-6 items-center rounded-pill border-brut border-ink-900 bg-pastel-butter px-2.5 font-mono text-[10px] uppercase tracking-wider">
                    soon
                  </span>
                )}
              </CardHeader>
              <div className="flex-1" />
              <CardFooter className="relative z-10">
                <CardTitle
                  className={cn(
                    "text-xl",
                    g.art &&
                      "rounded-pill border-brut border-ink-900 bg-card px-2.5 py-0.5 text-lg shadow-brut-sm",
                  )}
                >
                  {g.title}
                </CardTitle>
                <span
                  className={cn(
                    "font-mono text-xs text-ink-600",
                    g.art && "rounded-pill border-brut border-ink-900 bg-card px-2 py-0.5",
                  )}
                >
                  {g.best}
                </span>
              </CardFooter>
            </Card>
          </Link>
        ))}
        {list.length === 0 && (
          <Card tone="white" elevation="sm" padding="md" className="col-span-2 text-center">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-400">
              nothing here yet
            </p>
            <p className="mt-2 text-sm text-ink-600">
              Try another category — more games shipping soon.
            </p>
          </Card>
        )}
      </div>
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
  children: React.ReactNode;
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
