import { and, eq, sql } from "drizzle-orm";
import { follow, profile, user } from "@xade/db/schema";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@xade/ui";
import { stellarExpertBase } from "@/env";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/current-user";
import { Mascot, type MascotId } from "@/lib/mascots";
import { AuthButton } from "@/components/AuthButton";
import { FollowButton } from "@/components/FollowButton";
import { getProfileStats } from "@/lib/profile-stats";

const TONE_CLASS = {
  mint: "bg-pastel-mint",
  lilac: "bg-pastel-lilac",
  sky: "bg-pastel-sky",
  peach: "bg-pastel-peach",
  butter: "bg-pastel-butter",
  blush: "bg-pastel-blush",
} as const;

type Tone = keyof typeof TONE_CLASS;

void TONE_CLASS;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle: rawHandle } = await params;
  // Next.js 15 hands dynamic segments URL-encoded — `/@foo` arrives as
  // "%40foo". Decode before stripping the leading "@".
  const decoded = decodeURIComponent(rawHandle);
  const handle = decoded.startsWith("@") ? decoded.slice(1) : decoded;

  const db = getDb();
  if (!db) {
    return (
      <main className="mx-auto max-w-[480px] px-5 pt-16">
        <Card tone="blush" elevation="md" padding="lg">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-600">db not configured</p>
          <h1 className="mt-2 font-display text-2xl tracking-display">Can&apos;t load @{handle}</h1>
          <p className="mt-3 text-sm text-ink-600">
            Set <code className="font-mono">DATABASE_URL</code> in <code className="font-mono">.env.local</code> to view profiles.
          </p>
        </Card>
      </main>
    );
  }

  const row = await db
    .select({
      id: user.id,
      walletPublic: user.walletPublic,
      handle: profile.handle,
      displayName: profile.displayName,
      bio: profile.bio,
      mascotId: profile.mascotId,
      pastelTone: profile.pastelTone,
      lifetimePoints: profile.lifetimePoints,
    })
    .from(profile)
    .innerJoin(user, eq(user.id, profile.userId))
    .where(sql`lower(${profile.handle}) = ${handle.toLowerCase()}`)
    .limit(1);

  const target = row[0];
  if (!target) notFound();

  const me = await getCurrentUser();
  const isMe = me?.id === target.id;
  const tone = (target.pastelTone as Tone) ?? "mint";
  const mascot = (target.mascotId as MascotId) ?? "shard";

  const [stats, followingState] = await Promise.all([
    getProfileStats(target.id, target.lifetimePoints),
    me && !isMe
      ? db
          .select({ id: follow.followerId })
          .from(follow)
          .where(and(eq(follow.followerId, me.id), eq(follow.followeeId, target.id)))
          .limit(1)
      : Promise.resolve([]),
  ]);

  const initialFollowing = followingState.length > 0;
  const lifetimeXlm = (stats.lifetimePayoutStroops / 10_000_000).toFixed(2);

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-24 pt-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-ink-600 hover:text-ink-900"
      >
        ← home
      </Link>

      <Card tone={tone} elevation="lg" padding="lg" className="mb-8">
        <div className="flex items-start gap-4">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-md border-brut border-ink-900 bg-card shadow-brut-sm">
            <Mascot id={mascot} width={72} height={72} />
          </div>
          <div className="flex-1">
            <p className="font-mono text-xs text-ink-600">@{target.handle}</p>
            <h1 className="mt-1 font-display text-3xl leading-none tracking-display">
              {target.displayName ?? target.handle}
            </h1>
            {target.bio && <p className="mt-3 text-sm text-ink-600">{target.bio}</p>}
          </div>
        </div>
        <div className="mt-5 flex gap-3">
          {isMe ? (
            <AuthButton size="sm" variant="ghost" label="Sign out" />
          ) : me ? (
            <FollowButton targetUserId={target.id} initialFollowing={initialFollowing} />
          ) : (
            <AuthButton size="sm" variant="primary" label="Sign in to follow" />
          )}
        </div>
      </Card>

      <section className="grid grid-cols-3 gap-3">
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">points</p>
          <p className="mt-1 font-display text-2xl tracking-display">
            {stats.lifetimePoints.toLocaleString()}
          </p>
          <p className="font-mono text-[10px] text-ink-400">lifetime</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">streak</p>
          <p className="mt-1 font-display text-2xl tracking-display">
            {stats.streakWeeks}
            <span className="ml-0.5 text-base">🔥</span>
          </p>
          <p className="font-mono text-[10px] text-ink-400">weeks</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">earned</p>
          <p className="mt-1 font-display text-2xl tracking-display">{lifetimeXlm}</p>
          <p className="font-mono text-[10px] text-ink-400">XLM</p>
        </Card>
      </section>

      <section className="mt-10">
        <h2 className="section-title mb-4">High Scores</h2>
        {stats.bests.length === 0 ? (
          <Card tone="white" elevation="sm" padding="md">
            <p className="text-sm text-ink-600">
              No scores yet. {isMe ? "Pick a game and stack." : "Waiting on the first run."}
            </p>
            {isMe && (
              <Link
                href="/games"
                className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-cta px-4 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm"
              >
                Play
              </Link>
            )}
          </Card>
        ) : (
          <Card tone="white" elevation="sm" padding="sm">
            <ul className="divide-y divide-ink-900/10">
              {stats.bests.map((b) => (
                <li
                  key={b.gameSlug}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <Link
                    href={`/games/${b.gameSlug}`}
                    className="font-sans text-sm font-semibold text-ink-900 hover:underline"
                  >
                    {b.gameTitle}
                  </Link>
                  <span className="font-mono text-sm text-ink-900 tabular-nums">
                    {b.bestScore.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </section>

      {isMe && target.walletPublic && (
        <section className="mt-10">
          <h2 className="section-title mb-4">Wallet</h2>
          <Card tone="white" elevation="sm" padding="md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
              stellar address
            </p>
            <p className="mt-1 break-all font-mono text-xs text-ink-900">{target.walletPublic}</p>
            <a
              href={`${stellarExpertBase()}/account/${target.walletPublic}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-pastel-sky px-3 font-mono text-[10px] uppercase tracking-widest text-ink-900 hover:bg-pastel-mint"
            >
              view on stellar.expert →
            </a>
          </Card>
        </section>
      )}
    </main>
  );
}
