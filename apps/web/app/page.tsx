import { Card, CardFooter, CardHeader, CardTitle, cn } from "@xade/ui";
import { ArrowUpRight, Flame } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";
import { getCurrentUser } from "@/lib/auth/current-user";
import { GAMES } from "@/lib/games";

export default async function Home() {
  const me = await getCurrentUser();

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <header className="mb-4 flex items-center justify-between gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/xade-wordmark.svg"
          alt="Xade"
          className="h-10 w-auto min-w-0"
        />
        <div className="flex items-center gap-2">
          <div className="flex h-12 items-center gap-1.5 rounded-full bg-pastel-butter px-4">
            <Flame
              className="h-5 w-5 text-[#E85D4E]"
              strokeWidth={2.25}
              fill="currentColor"
              aria-hidden
            />
            <span className="font-display text-lg leading-none text-ink-900">4</span>
          </div>
        </div>
      </header>

      <Card tone="lilac" elevation="lg" padding="lg" className="mb-10">
        <p className="mb-2 font-mono text-xs uppercase tracking-widest text-ink-600">
          this week · stacking
        </p>
        <h1 className="mb-4 font-display text-4xl leading-[1.05] tracking-display text-ink-900">
          Play games.
          <br />
          Stack rewards.
        </h1>
        <p className="mb-6 text-base text-ink-600">
          Classic games. Friends. Weekly XLM rewards.
        </p>
        <div className="flex items-center gap-3">
          <Link
            href="/how-it-works"
            className="inline-flex h-14 items-center justify-center gap-2 whitespace-nowrap rounded-pill border-brut border-ink-900 bg-transparent px-6 font-sans text-base font-semibold text-ink-900 transition-all duration-micro ease-squish hover:bg-pastel-sky active:translate-x-0.5 active:translate-y-0.5"
          >
            How it works
          </Link>
          {me?.isOnboarded ? (
            <Link
              href="/games"
              aria-label="Play now"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-brut border-ink-900 border-2 bg-cta text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <ArrowUpRight className="h-7 w-7" strokeWidth={2.25} />
            </Link>
          ) : me ? (
            <Link
              href="/onboarding"
              aria-label="Finish setup"
              className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-brut border-ink-900 border-2 bg-cta text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <ArrowUpRight className="h-7 w-7" strokeWidth={2.25} />
            </Link>
          ) : (
            <AuthButton size="lg" variant="primary" iconOnly label="Get started" />
          )}
        </div>
      </Card>

      <h2 className="section-title mb-4 !text-xl">Games</h2>
      <div className="grid grid-cols-2 gap-4">
        {GAMES.map((g) => (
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
      </div>

   
    </main>
  );
}
