import { eq, sql } from "drizzle-orm";
import { profile, user } from "@xade/db/schema";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from "@xade/ui";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/current-user";
import { Mascot, type MascotId } from "@/lib/mascots";
import { AuthButton } from "@/components/AuthButton";

const TONE_CLASS = {
  mint: "bg-pastel-mint",
  lilac: "bg-pastel-lilac",
  sky: "bg-pastel-sky",
  peach: "bg-pastel-peach",
  butter: "bg-pastel-butter",
  blush: "bg-pastel-blush",
} as const;

type Tone = keyof typeof TONE_CLASS;

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle: rawHandle } = await params;
  const handle = rawHandle.startsWith("@") ? rawHandle.slice(1) : rawHandle;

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
            <button
              type="button"
              disabled
              className="inline-flex h-9 items-center justify-center rounded-pill border-brut border-ink-900 bg-transparent px-4 font-sans text-sm font-semibold text-ink-900 disabled:opacity-50"
              title="follow — wired in Phase 1.5"
            >
              + Follow
            </button>
          ) : (
            <AuthButton size="sm" variant="primary" label="Sign in to follow" />
          )}
        </div>
      </Card>

      <section className="grid grid-cols-3 gap-3">
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">points</p>
          <p className="mt-1 font-display text-2xl tracking-display">
            {target.lifetimePoints.toLocaleString()}
          </p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">streak</p>
          <p className="mt-1 font-display text-2xl tracking-display">0🔥</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">earned</p>
          <p className="mt-1 font-display text-2xl tracking-display">0.00</p>
          <p className="font-mono text-[10px] text-ink-400">XLM</p>
        </Card>
      </section>

      <section className="mt-10">
        <h2 className="section-title mb-4">High Scores</h2>
        <Card tone="white" elevation="sm" padding="md">
          <p className="text-sm text-ink-600">
            No scores yet. Scores will appear here once Stack ships in Phase 2.
          </p>
        </Card>
      </section>

      {isMe && target.walletPublic && (
        <section className="mt-10">
          <h2 className="section-title mb-4">Wallet</h2>
          <Card tone="white" elevation="sm" padding="md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
              stellar address
            </p>
            <p className="mt-1 break-all font-mono text-xs text-ink-900">{target.walletPublic}</p>
            <p className="mt-3 text-xs text-ink-400">
              Auto-provisioned via Privy. Funded by Launchtube on first action.
            </p>
          </Card>
        </section>
      )}
    </main>
  );
}
