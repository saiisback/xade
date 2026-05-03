import { Card } from "@xade/ui";
import {
  ArrowLeft,
  Check,
  Coins,
  ExternalLink,
  Gift,
  Hourglass,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { AuthButton } from "@/components/AuthButton";
import { ClaimButton } from "@/components/ClaimButton";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  getUserRewardHistory,
  getWelcomeBonus,
  type RewardWeek,
} from "@/app/actions/claims";
import { currentWeekIndex } from "@/lib/week";

export const metadata = {
  title: "Rewards — Xade",
};

function fmtXlm(stroops: number, decimals = 4) {
  return (stroops / 10_000_000).toFixed(decimals);
}

export default async function RewardsPage() {
  const me = await getCurrentUser();
  const week = currentWeekIndex();
  const [history, welcome] = me
    ? await Promise.all([getUserRewardHistory(me.id), getWelcomeBonus(me.id)])
    : ([[], null] as [RewardWeek[], null]);

  const open = history.find((h) => h.weekIndex === week) ?? null;
  const claimable = history.filter((h) => h.status === "claimable");
  const paid = history.filter((h) => h.status === "paid");

  const lifetimePaidStroops =
    paid.reduce((sum, w) => sum + (w.paidStroops ?? 0), 0) +
    (welcome?.amountStroops ?? 0);
  const claimableStroops = claimable.reduce((sum, w) => sum + w.estStroops, 0);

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
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">rewards</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">
          Your share.
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          Demo-tier: weekly XLM, paid from the Xade sponsor wallet on Stellar mainnet.
        </p>
      </header>

      {!me ? (
        <Card tone="lilac" elevation="lg" padding="lg" className="text-center">
          <h2 className="font-display text-2xl tracking-display">Sign in to track rewards</h2>
          <p className="mx-auto mt-2 max-w-[26ch] text-sm text-ink-600">
            Play to earn points. Top weeks pay real XLM to your wallet.
          </p>
          <div className="mt-5 flex justify-center">
            <AuthButton size="lg" variant="primary" label="Sign in" />
          </div>
        </Card>
      ) : (
        <>
          <Card tone="butter" elevation="lg" padding="lg" className="mb-6">
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
              week {week} · open
            </p>
            <div className="mt-3 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                  est. share if you stop now
                </p>
                <p className="mt-1 font-display text-5xl leading-none tracking-display">
                  {open ? fmtXlm(open.estStroops) : "0.0000"}
                </p>
                <p className="mt-1 font-mono text-xs text-ink-600">XLM</p>
              </div>
              <div className="flex h-20 w-20 items-center justify-center rounded-md border-brut border-ink-900 bg-card shadow-brut-sm">
                <Coins className="h-10 w-10 text-ink-900" strokeWidth={2.25} />
              </div>
            </div>
            <div className="mt-5 h-3 w-full overflow-hidden rounded-pill border-brut border-ink-900 bg-card">
              <div
                className="h-full rounded-pill bg-ink-900"
                style={{
                  width: `${Math.min(100, ((open?.points ?? 0) / 1000) * 100)}%`,
                }}
                aria-hidden
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-ink-600">
              <span>your pts · {(open?.points ?? 0).toLocaleString()}</span>
              <span>cap at 1000 pts → 0.5 XLM</span>
            </div>
          </Card>

          <section className="mb-8 grid grid-cols-3 gap-3">
            <Card tone="white" elevation="sm" padding="sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                claimable
              </p>
              <p className="mt-1 font-display text-2xl tracking-display">
                {fmtXlm(claimableStroops, 3)}
              </p>
              <p className="font-mono text-[10px] text-ink-400">XLM</p>
            </Card>
            <Card tone="white" elevation="sm" padding="sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                lifetime paid
              </p>
              <p className="mt-1 font-display text-2xl tracking-display">
                {fmtXlm(lifetimePaidStroops, 3)}
              </p>
              <p className="font-mono text-[10px] text-ink-400">XLM</p>
            </Card>
            <Card tone="white" elevation="sm" padding="sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">weeks</p>
              <p className="mt-1 flex items-center gap-1 font-display text-2xl tracking-display">
                {history.length}
                <Sparkles className="h-5 w-5 text-ink-900" strokeWidth={2.25} />
              </p>
              <p className="font-mono text-[10px] text-ink-400">played</p>
            </Card>
          </section>

          {welcome ? (
            <section className="mb-8">
              <Card tone="mint" elevation="md" padding="lg">
                <div className="flex items-start gap-3">
                  <Gift className="mt-0.5 h-5 w-5 text-ink-900" strokeWidth={2.25} />
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-sans text-base font-semibold text-ink-900">
                        Welcome bonus
                      </p>
                      <p className="font-display text-2xl tracking-display tabular-nums">
                        {fmtXlm(welcome.amountStroops, 2)}{" "}
                        <span className="font-mono text-xs text-ink-600">XLM</span>
                      </p>
                    </div>
                    <p className="mt-1 text-sm text-ink-600">
                      Paid on your first game-over. Real XLM in your wallet.
                    </p>
                    <a
                      href={welcome.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 rounded-pill border-brut border-ink-900 bg-card px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-900 hover:bg-pastel-sky"
                    >
                      view tx
                      <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.5} />
                    </a>
                  </div>
                </div>
              </Card>
            </section>
          ) : (
            <section className="mb-8">
              <Card tone="lilac" elevation="md" padding="lg">
                <div className="flex items-start gap-3">
                  <Gift className="mt-0.5 h-5 w-5 text-ink-900" strokeWidth={2.25} />
                  <div>
                    <p className="font-sans text-base font-semibold text-ink-900">
                      0.5 XLM welcome bonus
                    </p>
                    <p className="mt-1 text-sm text-ink-600">
                      Play your first game to unlock — paid straight to your wallet on game-over.
                    </p>
                    <Link
                      href="/games"
                      className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-cta px-4 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm"
                    >
                      Play a game
                    </Link>
                  </div>
                </div>
              </Card>
            </section>
          )}

          <section>
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="section-title !text-xl">History</h2>
              <span className="font-mono text-xs text-ink-400">
                {history.length === 0 ? "no plays yet" : `${history.length} weeks`}
              </span>
            </div>
            {history.length === 0 ? (
              <Card tone="white" elevation="sm" padding="md">
                <p className="text-sm text-ink-600">
                  Play a game this week and your share appears here.
                </p>
                <Link
                  href="/games"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-cta px-4 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm"
                >
                  Play
                </Link>
              </Card>
            ) : (
              <div className="space-y-3">
                {history.map((w) => (
                  <Card key={w.weekIndex} tone="white" elevation="sm" padding="md">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                          week {w.weekIndex}
                        </p>
                        <p className="mt-1 font-display text-xl tracking-display">
                          {w.status === "paid"
                            ? `${fmtXlm(w.paidStroops ?? 0)} XLM`
                            : w.status === "claimable"
                              ? `~${fmtXlm(w.estStroops)} XLM`
                              : "pending"}
                        </p>
                        <p className="mt-1 font-mono text-[10px] text-ink-600">
                          pts {w.points.toLocaleString()}
                        </p>
                      </div>
                      <StatusPill status={w.status} />
                    </div>

                    {w.status === "claimable" && (
                      <ClaimButton
                        weekIndex={w.weekIndex}
                        amountXlmHint={fmtXlm(w.estStroops)}
                      />
                    )}

                    {w.status === "paid" && w.explorerUrl && (
                      <a
                        href={w.explorerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 rounded-pill border-brut border-ink-900 bg-pastel-sky px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-900 hover:bg-pastel-mint"
                      >
                        view on stellar.expert
                        <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </a>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}

function StatusPill({ status }: { status: "open" | "claimable" | "paid" }) {
  const map = {
    open: { label: "open", bg: "bg-pastel-butter", Icon: Hourglass },
    claimable: { label: "claim", bg: "bg-pastel-mint", Icon: Coins },
    paid: { label: "paid", bg: "bg-pastel-sky", Icon: Check },
  } as const;
  const meta = map[status];
  const Icon = meta.Icon;
  return (
    <span
      className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-pill border-brut border-ink-900 ${meta.bg} px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-900`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.5} />
      {meta.label}
    </span>
  );
}
