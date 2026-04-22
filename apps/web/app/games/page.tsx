import { Card, CardFooter, CardHeader, CardTitle, cn } from "@xade/ui";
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
            className="pointer-events-none select-none object-cover opacity-70"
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

      <GamesFilter>
        {(category) => {
          const list = category ? GAMES.filter((g) => g.tag === category) : GAMES;
          return (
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
                <Card
                  tone="white"
                  elevation="sm"
                  padding="md"
                  className="col-span-2 text-center"
                >
                  <p className="font-mono text-xs uppercase tracking-widest text-ink-400">
                    nothing here yet
                  </p>
                  <p className="mt-2 text-sm text-ink-600">
                    Try another category — more games shipping soon.
                  </p>
                </Card>
              )}
            </div>
          );
        }}
      </GamesFilter>
    </main>
  );
}
