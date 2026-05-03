import { Card, cn } from "@xade/ui";
import { ArrowLeft, Crown } from "lucide-react";
import Link from "next/link";
import { Mascot, type MascotId } from "@/lib/mascots";
import { GAMES, getGame } from "@/lib/games";
import { LeaderboardGameSwitch } from "@/components/LeaderboardGameSwitch";
import {
  getGameLeaderboard,
  getGlobalWeeklyLeaderboard,
  type LeaderRow,
} from "@/lib/leaderboard";
import { currentWeekIndex } from "@/lib/week";
import { isDbConfigured } from "@/env";

export const metadata = {
  title: "Leaderboard — Xade",
};

const TONES = ["butter", "lilac", "mint"] as const;

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string }>;
}) {
  const { game: gameParam } = await searchParams;
  const game = gameParam ? getGame(gameParam) : null;
  const activeSlug = game?.slug ?? null;

  const week = currentWeekIndex();
  const rows: LeaderRow[] = isDbConfigured()
    ? activeSlug
      ? await getGameLeaderboard(activeSlug, 100)
      : await getGlobalWeeklyLeaderboard(100)
    : [];

  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);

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
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">
          {activeSlug
            ? `${game?.title.toLowerCase()} · all-time best`
            : `week ${week} · global`}
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">Leaderboard.</h1>
        <p className="mt-2 text-sm text-ink-600">
          {activeSlug
            ? "Top personal bests for this game."
            : "Top points this week. Resets Sunday."}
        </p>
      </header>

      <LeaderboardGameSwitch games={GAMES} active={activeSlug} />

      {!isDbConfigured() ? (
        <Card tone="blush" elevation="sm" padding="md">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-600">
            db not configured
          </p>
          <p className="mt-2 text-sm text-ink-600">
            Set <code className="font-mono">DATABASE_URL</code> in <code className="font-mono">.env.local</code> to populate the live leaderboard.
          </p>
        </Card>
      ) : rows.length === 0 ? (
        <Card tone="white" elevation="sm" padding="md" className="text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-400">no scores yet</p>
          <p className="mt-2 text-sm text-ink-600">
            {activeSlug
              ? "Be the first to set a score."
              : "First runs of the week will appear here."}
          </p>
          <Link
            href={activeSlug ? `/games/${activeSlug}` : "/games"}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-pill border-brut border-ink-900 bg-cta px-5 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm"
          >
            Play now
          </Link>
        </Card>
      ) : (
        <>
          <section className="mb-8">
            <div className="grid grid-cols-3 gap-3">
              {podium.map((row, i) => (
                <PodiumCard
                  key={row.userId}
                  row={row}
                  position={i}
                />
              ))}
              {Array.from({ length: Math.max(0, 3 - podium.length) }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className={cn(
                    "rounded-md border-brut border-ink-900 border-dashed bg-card/50 p-3 text-center opacity-60",
                    podium.length + i === 0 && "order-2 -translate-y-2",
                    podium.length + i === 1 && "order-1",
                    podium.length + i === 2 && "order-3",
                  )}
                >
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                    rank {podium.length + i + 1}
                  </p>
                  <p className="mt-2 font-mono text-xs text-ink-400">empty</p>
                </div>
              ))}
            </div>
          </section>

          {rest.length > 0 && (
            <section>
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="section-title !text-xl">All ranks</h2>
                <span className="font-mono text-xs text-ink-400">
                  {rows.length} {rows.length === 1 ? "player" : "players"}
                </span>
              </div>
              <Card tone="white" elevation="sm" padding="sm">
                <ul className="divide-y divide-ink-900/10">
                  {rest.map((row) => (
                    <li
                      key={row.userId}
                      className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-sky font-mono text-xs font-semibold">
                          {row.rank}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded-pill border-brut border-ink-900 bg-card">
                          <Mascot id={row.mascotId as MascotId} width={24} height={24} />
                        </div>
                        <Link
                          href={`/@${row.handle}`}
                          className="font-sans text-sm font-semibold text-ink-900 hover:underline"
                        >
                          @{row.handle}
                        </Link>
                      </div>
                      <span className="font-mono text-sm text-ink-900">
                        {row.score.toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function PodiumCard({ row, position }: { row: LeaderRow; position: number }) {
  return (
    <Card
      key={row.userId}
      tone={TONES[position]}
      elevation="md"
      padding="sm"
      className={cn(
        "flex flex-col items-center text-center",
        position === 0 && "order-2 -translate-y-2",
        position === 1 && "order-1",
        position === 2 && "order-3",
      )}
    >
      <div className="relative mb-2 flex h-16 w-16 items-center justify-center rounded-pill border-brut border-ink-900 bg-card shadow-brut-sm">
        <Mascot id={row.mascotId as MascotId} width={44} height={44} />
        {position === 0 && (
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
        {row.score.toLocaleString()} {row.scoreLabel}
      </span>
    </Card>
  );
}
