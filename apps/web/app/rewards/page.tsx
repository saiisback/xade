import { Card } from "@xade/ui";
import { ArrowLeft, Check, Coins, Hourglass, Sparkles, TrendingUp } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Rewards — Xade",
};

const WEEKS = [
  { week: 17, status: "open", pool: 482.14, yourPts: 2480, totalPts: 814200, claim: null },
  { week: 16, status: "claimable", pool: 441.02, yourPts: 1902, totalPts: 702118, claim: 1.193 },
  { week: 15, status: "paid", pool: 412.88, yourPts: 1440, totalPts: 688210, claim: 0.864 },
  { week: 14, status: "paid", pool: 396.5, yourPts: 1120, totalPts: 651004, claim: 0.682 },
] as const;

export default function RewardsPage() {
  const open = WEEKS[0];
  const yourShare = (open.yourPts / open.totalPts) * open.pool;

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
          Weekly XLM, funded by on-chain yield. Paid every Sunday.
        </p>
      </header>

      <Card tone="butter" elevation="lg" padding="lg" className="mb-6">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
          week 17 · closes sunday
        </p>
        <div className="mt-3 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
              your est. share
            </p>
            <p className="mt-1 font-display text-5xl leading-none tracking-display">
              {yourShare.toFixed(3)}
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
              width: `${Math.min(100, Math.round((open.yourPts / open.totalPts) * 100 * 50))}%`,
            }}
            aria-hidden
          />
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-ink-600">
          <span>
            your pts · {open.yourPts.toLocaleString()} / {open.totalPts.toLocaleString()}
          </span>
          <span>pool · {open.pool} XLM</span>
        </div>
      </Card>

      <section className="mb-8 grid grid-cols-3 gap-3">
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">claimable</p>
          <p className="mt-1 font-display text-2xl tracking-display">1.193</p>
          <p className="font-mono text-[10px] text-ink-400">XLM</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">lifetime</p>
          <p className="mt-1 font-display text-2xl tracking-display">3.74</p>
          <p className="font-mono text-[10px] text-ink-400">XLM</p>
        </Card>
        <Card tone="white" elevation="sm" padding="sm">
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">streak</p>
          <p className="mt-1 flex items-center gap-1 font-display text-2xl tracking-display">
            4
            <Sparkles className="h-5 w-5 text-ink-900" strokeWidth={2.25} />
          </p>
          <p className="font-mono text-[10px] text-ink-400">weeks</p>
        </Card>
      </section>

      <section className="mb-8">
        <Card tone="mint" elevation="md" padding="lg">
          <div className="flex items-start gap-3">
            <TrendingUp className="mt-0.5 h-5 w-5 text-ink-900" strokeWidth={2.25} />
            <div>
              <p className="font-sans text-base font-semibold text-ink-900">
                Your rewards are funded by yield — not by other players.
              </p>
              <p className="mt-2 text-sm text-ink-600">
                The treasury principal stays locked. Only the interest pays the pool. That's
                why this is sustainable every week.
              </p>
              <Link
                href="/how-it-works"
                className="mt-3 inline-flex items-center gap-1 font-mono text-xs font-semibold text-ink-900 underline"
              >
                read the full breakdown →
              </Link>
            </div>
          </div>
        </Card>
      </section>

      <section>
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="section-title !text-xl">History</h2>
          <span className="font-mono text-xs text-ink-400">last 4 weeks</span>
        </div>
        <div className="space-y-3">
          {WEEKS.map((w) => (
            <Card key={w.week} tone="white" elevation="sm" padding="md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-400">
                    week {w.week}
                  </p>
                  <p className="mt-1 font-display text-xl tracking-display">
                    {w.claim ? `${w.claim} XLM` : "pending"}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-ink-600">
                    pts {w.yourPts.toLocaleString()} · pool {w.pool} XLM
                  </p>
                </div>
                <StatusPill status={w.status} />
              </div>
              {w.status === "claimable" && (
                <button
                  type="button"
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-pill border-brut border-ink-900 bg-cta px-5 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  Claim {w.claim} XLM
                </button>
              )}
            </Card>
          ))}
        </div>
      </section>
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
