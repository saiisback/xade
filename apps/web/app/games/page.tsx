import { Card } from "@xade/ui";
import { Clock, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GAMES } from "@/lib/games";
import { GamesFilter } from "@/components/GamesFilter";

export const metadata = {
  title: "Games — Xade",
};

export default function GamesPage() {
  const featured = GAMES[0]!;
  const totalPlayers = GAMES.reduce((sum, g) => sum + g.playersThisWeek, 0);

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <header className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">the arcade</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">All games.</h1>
        <p className="mt-2 text-sm text-ink-600">
          Six classics. One weekly pool. Play whenever.
        </p>
      </header>

      <Card tone="sky" elevation="lg" padding="lg" className="mb-8 relative overflow-hidden">
        {featured.art && (
          <Image
            src={featured.art}
            alt=""
            aria-hidden
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            className="pointer-events-none select-none object-cover object-right opacity-25 [mask-image:linear-gradient(to_left,black,transparent_70%)]"
          />
        )}
        <div className="relative z-10">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
            tournament · week 17
          </p>
          <h2 className="mt-2 font-display text-3xl leading-none tracking-display">
            {featured.title} open
          </h2>
          <p className="mt-3 max-w-[28ch] text-sm text-ink-600">
            Top 100 scores this week share the pool. Entry is free.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <Link
              href={`/games/${featured.slug}`}
              className="inline-flex h-12 items-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-6 font-sans text-base font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Enter
            </Link>
            <Link
              href="/leaderboard"
              className="inline-flex h-12 items-center gap-2 rounded-pill border-brut border-ink-900 bg-card px-5 font-sans text-base font-semibold text-ink-900 transition-all duration-micro ease-squish hover:bg-pastel-butter"
            >
              Ranks
            </Link>
          </div>
        </div>
      </Card>

      <section className="mb-6 grid grid-cols-2 gap-3">
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">this week</p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-2xl tracking-display">
            <Users className="h-4 w-4 text-ink-600" strokeWidth={2.25} />
            {totalPlayers.toLocaleString()}
          </p>
          <p className="font-mono text-[10px] text-ink-400">players</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">pool resets</p>
          <p className="mt-1 flex items-center gap-1.5 font-display text-2xl tracking-display">
            <Clock className="h-4 w-4 text-ink-600" strokeWidth={2.25} />
            3d 14h
          </p>
          <p className="font-mono text-[10px] text-ink-400">until sunday</p>
        </Card>
      </section>

      <GamesFilter games={GAMES} />
    </main>
  );
}
