import { Card } from "@xade/ui";
import { ArrowLeft, Clock, Play, Trophy, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGame, GAMES } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGame(slug);
  return { title: g ? `${g.title} — Xade` : "Game — Xade" };
}

const STUB_LEADERBOARD = [
  { rank: 1, handle: "zee", score: "24,180", mascot: "orb" },
  { rank: 2, handle: "kiro", score: "21,902", mascot: "shard" },
  { rank: 3, handle: "mimi", score: "20,441", mascot: "brick" },
  { rank: 4, handle: "dune", score: "18,002", mascot: "spark" },
  { rank: 5, handle: "lark", score: "17,410", mascot: "wedge" },
];

export default async function GamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <Link
        href="/games"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-ink-600 hover:text-ink-900"
      >
        <ArrowLeft className="h-3 w-3" strokeWidth={2.25} />
        all games
      </Link>

      <Card tone={game.tone} elevation="lg" padding="lg" className="mb-6 relative overflow-hidden">
        {game.art && (
          <Image
            src={game.art}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="pointer-events-none select-none object-cover opacity-60"
          />
        )}
        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-6 items-center rounded-pill border-brut border-ink-900 bg-card px-2.5 font-mono text-[10px] uppercase tracking-wider">
              {game.tag}
            </span>
            {game.status === "soon" && (
              <span className="inline-flex h-6 items-center rounded-pill border-brut border-ink-900 bg-pastel-butter px-2.5 font-mono text-[10px] uppercase tracking-wider">
                coming soon
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-5xl leading-[0.95] tracking-display">
            {game.title}
          </h1>
          <p className="mt-3 max-w-[28ch] text-base text-ink-600">{game.tagline}</p>
          <div className="mt-6 flex gap-2">
            {game.status === "live" ? (
              <Link
                href={`/games/${game.slug}/play`}
                className="inline-flex h-14 items-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-7 font-sans text-lg font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <Play className="h-5 w-5" strokeWidth={2.25} fill="currentColor" />
                Play
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex h-14 items-center gap-2 rounded-pill border-brut border-ink-900 bg-card px-7 font-sans text-lg font-semibold text-ink-900 disabled:opacity-60"
              >
                Notify me
              </button>
            )}
          </div>
        </div>
      </Card>

      <section className="mb-8 grid grid-cols-3 gap-3">
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">your best</p>
          <p className="mt-1 font-display text-xl tracking-display">{game.best}</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">avg run</p>
          <p className="mt-1 flex items-center gap-1 font-display text-xl tracking-display">
            <Clock className="h-4 w-4 text-ink-600" strokeWidth={2.25} />
            {game.avgPlayTime}
          </p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">players</p>
          <p className="mt-1 flex items-center gap-1 font-display text-xl tracking-display">
            <Users className="h-4 w-4 text-ink-600" strokeWidth={2.25} />
            {game.playersThisWeek.toLocaleString()}
          </p>
        </Card>
      </section>

      <section className="mb-10">
        <h2 className="section-title mb-4 !text-xl">How to play</h2>
        <Card tone="white" elevation="sm" padding="md">
          <p className="text-sm text-ink-600">{game.description}</p>
          <ol className="mt-4 space-y-2.5">
            {game.howToPlay.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-ink-900">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-mint font-mono text-xs font-semibold">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Card>
      </section>

      <section className="mb-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="section-title !text-xl">Top this week</h2>
          <Link
            href={`/leaderboard?game=${game.slug}`}
            className="font-mono text-xs text-ink-600 hover:text-ink-900"
          >
            full list →
          </Link>
        </div>
        <Card tone="white" elevation="sm" padding="sm">
          <ul className="divide-y divide-ink-900/10">
            {STUB_LEADERBOARD.map((row) => (
              <li
                key={row.rank}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-butter font-mono text-xs font-semibold">
                    {row.rank}
                  </span>
                  <Link
                    href={`/@${row.handle}`}
                    className="font-sans text-sm font-semibold text-ink-900 hover:underline"
                  >
                    @{row.handle}
                  </Link>
                </div>
                <span className="font-mono text-sm text-ink-900">{row.score}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <h2 className="section-title mb-4 !text-xl">Rewards</h2>
        <Card tone="mint" elevation="sm" padding="md">
          <div className="flex items-start gap-3">
            <Trophy className="mt-0.5 h-5 w-5 text-ink-900" strokeWidth={2.25} />
            <div>
              <p className="text-sm font-semibold text-ink-900">Top 100 share the pool</p>
              <p className="mt-1.5 text-xs text-ink-600">
                Points converted weekly. Pro-rata share of treasury yield paid in XLM.{" "}
                <Link href="/how-it-works" className="underline">
                  how it works
                </Link>
              </p>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
