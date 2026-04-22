import { Card, cn } from "@xade/ui";
import { ArrowLeft, Crown, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Mascot, type MascotId } from "@/lib/mascots";
import { GAMES } from "@/lib/games";
import { LeaderboardGameSwitch } from "@/components/LeaderboardGameSwitch";

export const metadata = {
  title: "Leaderboard — Xade",
};

type Row = {
  rank: number;
  handle: string;
  display: string;
  points: number;
  mascot: MascotId;
  change: number;
};

const ROWS: Row[] = [
  { rank: 1, handle: "zee", display: "Zee", points: 24180, mascot: "orb", change: 2 },
  { rank: 2, handle: "kiro", display: "Kiro", points: 21902, mascot: "shard", change: -1 },
  { rank: 3, handle: "mimi", display: "Mimi", points: 20441, mascot: "brick", change: 1 },
  { rank: 4, handle: "dune", display: "Dune", points: 18002, mascot: "spark", change: 0 },
  { rank: 5, handle: "lark", display: "Lark", points: 17410, mascot: "wedge", change: 4 },
  { rank: 6, handle: "poe", display: "Poe", points: 16220, mascot: "halo", change: -3 },
  { rank: 7, handle: "vela", display: "Vela", points: 15980, mascot: "orb", change: 0 },
  { rank: 8, handle: "nori", display: "Nori", points: 15104, mascot: "brick", change: 6 },
  { rank: 9, handle: "halo", display: "Halo", points: 14877, mascot: "halo", change: -2 },
  { rank: 10, handle: "indi", display: "Indi", points: 14301, mascot: "shard", change: 1 },
  { rank: 11, handle: "wisp", display: "Wisp", points: 13220, mascot: "wedge", change: 0 },
  { rank: 12, handle: "juno", display: "Juno", points: 12880, mascot: "spark", change: -4 },
];

const TONES = ["butter", "lilac", "mint"] as const;

export default function LeaderboardPage() {
  const podium = ROWS.slice(0, 3);
  const rest = ROWS.slice(3);

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-ink-600 hover:text-ink-900"
      >
        <ArrowLeft className="h-3 w-3" strokeWidth={2.25} />
        home
      </Link>

      <header className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">week 17 · global</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">Leaderboard.</h1>
        <p className="mt-2 text-sm text-ink-600">
          Top 100 split the pool on Sunday. Keep climbing.
        </p>
      </header>

      <LeaderboardGameSwitch games={GAMES} />

      <section className="mb-8">
        <div className="grid grid-cols-3 gap-3">
          {podium.map((row, i) => (
            <Card
              key={row.rank}
              tone={TONES[i]}
              elevation="md"
              padding="sm"
              className={cn(
                "flex flex-col items-center text-center",
                i === 0 && "order-2 -translate-y-2",
                i === 1 && "order-1",
                i === 2 && "order-3",
              )}
            >
              <div className="relative mb-2 flex h-16 w-16 items-center justify-center rounded-pill border-brut border-ink-900 bg-card shadow-brut-sm">
                <Mascot id={row.mascot} width={44} height={44} />
                {i === 0 && (
                  <Crown
                    className="absolute -top-5 left-1/2 h-6 w-6 -translate-x-1/2 text-ink-900"
                    strokeWidth={2.25}
                    fill="#FFF4C2"
                  />
                )}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
                #{row.rank}
              </span>
              <Link
                href={`/@${row.handle}`}
                className="mt-0.5 font-display text-base tracking-display hover:underline"
              >
                @{row.handle}
              </Link>
              <span className="mt-1 font-mono text-xs text-ink-600">
                {row.points.toLocaleString()}
              </span>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="section-title !text-xl">All ranks</h2>
          <span className="font-mono text-xs text-ink-400">{ROWS.length} of 100</span>
        </div>
        <Card tone="white" elevation="sm" padding="sm">
          <ul className="divide-y divide-ink-900/10">
            {rest.map((row) => (
              <li
                key={row.rank}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-sky font-mono text-xs font-semibold">
                    {row.rank}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-pill border-brut border-ink-900 bg-card">
                    <Mascot id={row.mascot} width={24} height={24} />
                  </div>
                  <Link
                    href={`/@${row.handle}`}
                    className="font-sans text-sm font-semibold text-ink-900 hover:underline"
                  >
                    @{row.handle}
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-ink-900">
                    {row.points.toLocaleString()}
                  </span>
                  <ChangePill change={row.change} />
                </div>
              </li>
            ))}
          </ul>
        </Card>
        <p className="mt-4 text-center font-mono text-xs text-ink-400">
          ranks 13–100 unlock once you play this week
        </p>
      </section>
    </main>
  );
}

function ChangePill({ change }: { change: number }) {
  if (change === 0) {
    return (
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-pill border-brut border-ink-900 bg-card font-mono text-[10px] text-ink-400">
        —
      </span>
    );
  }
  const up = change > 0;
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-pill border-brut border-ink-900 px-1.5 font-mono text-[10px] font-semibold",
        up ? "bg-pastel-mint text-ink-900" : "bg-pastel-blush text-ink-900",
      )}
    >
      {up ? (
        <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
      ) : (
        <TrendingDown className="h-3 w-3" strokeWidth={2.5} />
      )}
      {Math.abs(change)}
    </span>
  );
}
