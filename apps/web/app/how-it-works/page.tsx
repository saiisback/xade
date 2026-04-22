import { Card } from "@xade/ui";
import { ArrowLeft, Coins, Gamepad2, Share2, Sparkles, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "How it works — Xade",
};

const STEPS = [
  {
    tone: "mint" as const,
    icon: Gamepad2,
    label: "01",
    title: "Play",
    body: "Pick a game. Go for a score. No ads, no signups between runs, no timer paywalls.",
  },
  {
    tone: "lilac" as const,
    icon: Sparkles,
    label: "02",
    title: "Stack points",
    body: "Every run earns points — more for higher scores, streaks, and weekly tournaments.",
  },
  {
    tone: "butter" as const,
    icon: Coins,
    label: "03",
    title: "Share the pool",
    body: "Sundays, points convert to a pro-rata share of the weekly XLM rewards pool.",
  },
];

const FAQ = [
  {
    q: "Where does the pool come from?",
    a: "From treasury yield, not from other players. We hold the principal in on-chain yield strategies and pay out only the interest — which means rewards are sustainable week after week, not a countdown.",
  },
  {
    q: "Do I need a wallet?",
    a: "No. Sign in with email or passkey and a Stellar wallet is created for you in the background. Claim XLM any time. You can also export keys if you want self-custody.",
  },
  {
    q: "Is it gambling?",
    a: "No. All MVP games are skill-based and async single-player. Your reward share depends on your score — there's no wager, no house, and no chance mechanics.",
  },
  {
    q: "What about fees?",
    a: "Transactions are sponsored for you. You never need XLM in your wallet to play, claim, or post — Launchtube covers the network fees on your behalf.",
  },
  {
    q: "Can I build a game for Xade?",
    a: "Yes. Third-party games publish via an iframe + postMessage SDK (Farcaster Frames style). Dev rev-share kicks in once your game meets active-player thresholds.",
  },
];

export default function HowItWorksPage() {
  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-ink-600 hover:text-ink-900"
      >
        <ArrowLeft className="h-3 w-3" strokeWidth={2.25} />
        home
      </Link>

      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">how it works</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">
          Play. Stack.
          <br />
          Share the pool.
        </h1>
        <p className="mt-3 max-w-[34ch] text-base text-ink-600">
          Xade is a classic arcade where your weekly scores turn into a share of a real XLM
          rewards pool. Backed by on-chain yield. No ads, no microtransactions.
        </p>
      </header>

      <section className="mb-12 space-y-4">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.label} tone={step.tone} elevation="md" padding="lg">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md border-brut border-ink-900 bg-card shadow-brut-sm">
                  <Icon className="h-6 w-6 text-ink-900" strokeWidth={2.25} />
                </div>
                <div className="flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
                    {step.label}
                  </p>
                  <h2 className="mt-1 font-display text-2xl leading-none tracking-display">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-sm text-ink-600">{step.body}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </section>

      <section className="mb-12">
        <h2 className="section-title mb-4 !text-xl">The money side</h2>
        <Card tone="white" elevation="md" padding="lg">
          <div className="space-y-5 text-sm text-ink-600">
            <div className="flex items-start gap-3">
              <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-ink-900" strokeWidth={2.25} />
              <p>
                <span className="font-semibold text-ink-900">Treasury earns yield.</span> Funds are
                deployed into on-chain strategies on Stellar. The principal is never spent.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Coins className="mt-0.5 h-5 w-5 shrink-0 text-ink-900" strokeWidth={2.25} />
              <p>
                <span className="font-semibold text-ink-900">Yield becomes the pool.</span> Every
                week, the yield accrued becomes the XLM pool paid out to players.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-ink-900" strokeWidth={2.25} />
              <p>
                <span className="font-semibold text-ink-900">Split pro-rata by points.</span> Your
                points ÷ total points × pool = your claim. Paid in XLM, claimed from your profile.
              </p>
            </div>
          </div>
        </Card>
      </section>

      <section className="mb-12">
        <h2 className="section-title mb-4 !text-xl">Questions</h2>
        <div className="space-y-3">
          {FAQ.map((f) => (
            <Card key={f.q} tone="white" elevation="sm" padding="md">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <span className="font-sans text-base font-semibold text-ink-900">{f.q}</span>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-card font-mono text-sm transition-transform duration-micro ease-squish group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-600">{f.a}</p>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <Card tone="peach" elevation="lg" padding="lg">
          <div className="flex items-start gap-4">
            <Share2 className="mt-1 h-6 w-6 shrink-0 text-ink-900" strokeWidth={2.25} />
            <div className="flex-1">
              <h2 className="font-display text-2xl leading-none tracking-display">
                Ready to stack?
              </h2>
              <p className="mt-2 text-sm text-ink-600">
                Pick a game. First run takes about a minute.
              </p>
              <Link
                href="/games"
                className="mt-5 inline-flex h-12 items-center rounded-pill border-brut border-ink-900 bg-cta px-6 font-sans text-base font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                Browse games →
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
