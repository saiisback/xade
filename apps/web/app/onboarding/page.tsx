import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/OnboardingForm";
import { getCurrentUser } from "@/lib/auth/current-user";
import { isAuthConfigured, isDbConfigured } from "@/env";
import { Card } from "@xade/ui";

export default async function OnboardingPage() {
  if (!isAuthConfigured() || !isDbConfigured()) {
    return (
      <main className="mx-auto max-w-[480px] px-5 pt-16">
        <Card tone="blush" elevation="md" padding="lg">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-600">setup needed</p>
          <h1 className="mt-2 font-display text-2xl tracking-display">Configure Privy + Postgres</h1>
          <p className="mt-3 text-sm text-ink-600">
            Copy <code className="font-mono">.env.example</code> → <code className="font-mono">.env.local</code>,
            fill in <code className="font-mono">NEXT_PUBLIC_PRIVY_APP_ID</code>,{" "}
            <code className="font-mono">PRIVY_APP_SECRET</code>, and <code className="font-mono">DATABASE_URL</code>,
            then run <code className="font-mono">pnpm --filter @xade/db db:push</code>.
          </p>
        </Card>
      </main>
    );
  }

  const me = await getCurrentUser();
  if (!me) redirect("/");
  if (me.isOnboarded) redirect(`/@${me.handle}`);

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-16 pt-10">
      <header className="mb-8">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">onboarding</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">
          Claim your handle.
        </h1>
        <p className="mt-2 max-w-[36ch] text-sm text-ink-600">
          Your handle is how friends find you. Pick a mascot and a card tone — you can change
          everything later.
        </p>
      </header>
      <OnboardingForm />
    </main>
  );
}
