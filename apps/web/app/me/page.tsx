import { Card } from "@xade/ui";
import { UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { AuthButton } from "@/components/AuthButton";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function MePage() {
  const me = await getCurrentUser();

  if (me?.isOnboarded) redirect(`/@${me.handle}`);
  if (me) redirect("/onboarding");

  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <header className="mb-6">
        <p className="font-mono text-xs uppercase tracking-widest text-ink-600">your profile</p>
        <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">You.</h1>
      </header>

      <Card tone="lilac" elevation="lg" padding="lg" className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-brut border-ink-900 border-2 bg-card shadow-brut-sm">
          <UserRound className="h-7 w-7 text-ink-900" strokeWidth={2.25} />
        </div>
        <h2 className="font-display text-2xl tracking-display">Sign in to play</h2>
        <p className="mx-auto mt-2 max-w-[26ch] text-sm text-ink-600">
          Pick a handle, stack points, and earn a share of the weekly XLM pool.
        </p>
        <div className="mt-5 flex justify-center">
          <AuthButton size="lg" variant="primary" label="Sign in" />
        </div>
      </Card>
    </main>
  );
}
