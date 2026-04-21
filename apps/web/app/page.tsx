import { Card, CardBody, CardFooter, CardHeader, CardTitle, cn } from "@xade/ui";
import { Flame, UserRound } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";
import { WalletBinder } from "@/components/WalletBinder";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAuthConfigured } from "@/env";

const GAMES = [
  { title: "Stack", tone: "mint", tag: "Arcade", best: "18,420", art: "/hero-stack.png" },
  { title: "Snake", tone: "lilac", tag: "Arcade", best: "9,310", art: "/hero-social.png" },
  { title: "Bubble Pop", tone: "blush", tag: "Puzzle", best: "12,700", art: null },
  { title: "Mini Crossword", tone: "butter", tag: "Word", best: "2:41", art: null },
  { title: "2048", tone: "sky", tag: "Puzzle", best: "16,384", art: null },
  { title: "Reflex", tone: "peach", tag: "Reflex", best: "0.214s", art: null },
] as const;

export default async function Home() {
  const me = await getCurrentUser();

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-24 pt-10">
      {isAuthConfigured() && <WalletBinder />}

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
          <Link
            href={me?.handle ? `/@${me.handle}` : "/onboarding"}
            aria-label={me?.handle ? `@${me.handle}` : "Sign in"}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-pastel-butter text-ink-900 transition-transform duration-micro ease-squish hover:-translate-y-0.5 active:translate-y-0"
          >
            <UserRound className="h-5 w-5" strokeWidth={2.25} aria-hidden />
          </Link>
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
        <div className="flex">
          <Link
            href="/how-it-works"
            className="inline-flex h-14 items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-transparent px-7 font-sans text-lg font-semibold text-ink-900 transition-all duration-micro ease-squish hover:bg-pastel-sky active:translate-x-0.5 active:translate-y-0.5"
          >
            How it works
          </Link>
          {me?.isOnboarded ? (
            <Link
              href="/games"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-7 font-sans text-lg font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Play now
            </Link>
          ) : me ? (
            <Link
              href="/onboarding"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-7 font-sans text-lg font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              Finish setup
            </Link>
          ) : (
            <AuthButton size="lg" variant="primary" label="Get started" />
          )}
        </div>
      </Card>

      <h2 className="section-title mb-4 !text-xl">Games</h2>
      <div className="grid grid-cols-2 gap-4">
        {GAMES.map((g) => (
          <Card
            key={g.title}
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
        ))}
      </div>

      <section className="mt-12">
        <h2 className="section-title mb-4 !text-xl">Your week</h2>
        <div className="grid grid-cols-3 gap-3">
          <Card tone="white" elevation="sm" padding="sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">points</p>
            <p className="mt-1 font-display text-2xl tracking-display">2,480</p>
          </Card>
          <Card tone="white" elevation="sm" padding="sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">streak</p>
            <p className="mt-1 flex items-center gap-1 font-display text-2xl tracking-display">
              4
              <Flame className="h-5 w-5 text-pastel-peach" strokeWidth={2.25} fill="currentColor" />
            </p>
          </Card>
          <Card tone="white" elevation="sm" padding="sm">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">earned</p>
            <p className="mt-1 font-display text-2xl tracking-display">0.38</p>
            <p className="font-mono text-[10px] text-ink-400">XLM est.</p>
          </Card>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-4 z-20 mx-auto max-w-[480px] px-5">
        <div className="rounded-lg border-brut border-ink-900 bg-cta px-5 py-4 text-cta-ink shadow-brut-lg">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-lg leading-none tracking-display">Play now</p>
              <p className="mt-1 text-xs opacity-75">one tap · no signup</p>
            </div>
            <AuthButton size="md" variant="pastel" className="shrink-0" label="Start →" />
          </div>
        </div>
      </div>
    </main>
  );
}
