import { Card } from "@xade/ui";
import { ArrowLeft, Search, UserPlus } from "lucide-react";
import Link from "next/link";
import { Mascot, type MascotId } from "@/lib/mascots";

export const metadata = {
  title: "Friends — Xade",
};

type Friend = {
  handle: string;
  display: string;
  mascot: MascotId;
  bestGame: string;
  bestScore: string;
  mutuals: number;
  following?: boolean;
};

const FOLLOWING: Friend[] = [
  { handle: "zee", display: "Zee", mascot: "orb", bestGame: "Stack", bestScore: "24,180", mutuals: 12, following: true },
  { handle: "kiro", display: "Kiro", mascot: "shard", bestGame: "Snake", bestScore: "21,902", mutuals: 7, following: true },
  { handle: "mimi", display: "Mimi", mascot: "brick", bestGame: "Stack", bestScore: "20,441", mutuals: 4, following: true },
];

const SUGGESTED: Friend[] = [
  { handle: "dune", display: "Dune", mascot: "spark", bestGame: "Snake", bestScore: "18,002", mutuals: 6 },
  { handle: "lark", display: "Lark", mascot: "wedge", bestGame: "Stack", bestScore: "17,410", mutuals: 3 },
  { handle: "poe", display: "Poe", mascot: "halo", bestGame: "Snake", bestScore: "16,220", mutuals: 2 },
  { handle: "vela", display: "Vela", mascot: "orb", bestGame: "Stack", bestScore: "15,980", mutuals: 1 },
];

export default function FriendsPage() {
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
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">friends</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">
          Who you stack with.
        </h1>
      </header>

      <label className="mb-8 flex h-14 items-center gap-3 rounded-pill border-brut border-ink-900 bg-card px-5 shadow-brut-sm transition-shadow focus-within:shadow-brut-md">
        <Search className="h-4 w-4 text-ink-600" strokeWidth={2.25} />
        <input
          type="search"
          placeholder="search @handle"
          className="flex-1 bg-transparent font-sans text-base text-ink-900 outline-none placeholder:text-ink-400"
        />
      </label>

      <section className="mb-10">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="section-title !text-xl">Following</h2>
          <span className="font-mono text-xs text-ink-400">{FOLLOWING.length}</span>
        </div>
        <Card tone="white" elevation="sm" padding="sm">
          <ul className="divide-y divide-ink-900/10">
            {FOLLOWING.map((f) => (
              <FriendRow key={f.handle} friend={f} />
            ))}
          </ul>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="section-title !text-xl">Suggested</h2>
          <span className="font-mono text-xs text-ink-400">mutuals this week</span>
        </div>
        <div className="space-y-3">
          {SUGGESTED.map((f) => (
            <SuggestedCard key={f.handle} friend={f} />
          ))}
        </div>
      </section>
    </main>
  );
}

function FriendRow({ friend }: { friend: Friend }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
      <Link href={`/@${friend.handle}`} className="flex min-w-0 flex-1 items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-sky">
          <Mascot id={friend.mascot} width={30} height={30} />
        </div>
        <div className="min-w-0">
          <p className="truncate font-sans text-sm font-semibold text-ink-900">
            {friend.display}
          </p>
          <p className="truncate font-mono text-[11px] text-ink-600">
            @{friend.handle} · {friend.bestGame} {friend.bestScore}
          </p>
        </div>
      </Link>
      <button
        type="button"
        className="inline-flex h-9 shrink-0 items-center rounded-pill border-brut border-ink-900 bg-card px-3 font-sans text-xs font-semibold transition-colors hover:bg-pastel-lilac"
      >
        Following
      </button>
    </li>
  );
}

function SuggestedCard({ friend }: { friend: Friend }) {
  const tones = ["mint", "lilac", "peach", "butter"] as const;
  const tone = tones[friend.handle.charCodeAt(0) % tones.length];
  return (
    <Card tone={tone} elevation="sm" padding="md">
      <div className="flex items-center gap-3">
        <Link
          href={`/@${friend.handle}`}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-card shadow-brut-sm"
        >
          <Mascot id={friend.mascot} width={40} height={40} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/@${friend.handle}`}
            className="block truncate font-display text-lg leading-none tracking-display hover:underline"
          >
            {friend.display}
          </Link>
          <p className="mt-1 truncate font-mono text-[11px] text-ink-600">
            @{friend.handle} · {friend.mutuals} mutuals
          </p>
          <p className="mt-1 truncate font-mono text-[11px] text-ink-600">
            best · {friend.bestGame} {friend.bestScore}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-ink-900 px-3.5 font-sans text-xs font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <UserPlus className="h-3.5 w-3.5" strokeWidth={2.5} />
          Follow
        </button>
      </div>
    </Card>
  );
}
