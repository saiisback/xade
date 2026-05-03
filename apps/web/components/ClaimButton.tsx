"use client";

import { Coins, ExternalLink, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { claimReward, type ClaimResult } from "@/app/actions/claims";

type Props = {
  weekIndex: number;
  /** display amount in XLM, server may return a different precise share */
  amountXlmHint: string;
};

export function ClaimButton({ weekIndex, amountXlmHint }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ClaimResult | null>(null);

  function onClick() {
    setResult(null);
    startTransition(async () => {
      const r = await claimReward({ weekIndex });
      setResult(r);
      if (r.ok) router.refresh();
    });
  }

  if (result?.ok) {
    return (
      <a
        href={result.explorerUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-pastel-mint px-5 font-sans text-sm font-semibold text-ink-900 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md transition-all duration-micro ease-squish"
      >
        <Coins className="h-4 w-4" strokeWidth={2.5} />
        Paid {(result.amountStroops / 10_000_000).toFixed(4)} XLM · view tx
        <ExternalLink className="h-3 w-3" strokeWidth={2.5} />
      </a>
    );
  }

  if (result && !result.ok) {
    return (
      <div className="mt-4">
        <button
          type="button"
          onClick={onClick}
          disabled={pending}
          className="inline-flex h-11 w-full items-center justify-center rounded-pill border-brut border-ink-900 bg-cta px-5 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md transition-all duration-micro ease-squish disabled:opacity-60"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
          ) : (
            `Retry claim`
          )}
        </button>
        <p className="mt-2 text-center font-mono text-[10px] text-danger">
          {result.error.replace(/_/g, " ")}
        </p>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-5 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md transition-all duration-micro ease-squish disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
          Claiming…
        </>
      ) : (
        <>
          <Coins className="h-4 w-4" strokeWidth={2.5} />
          Claim ~{amountXlmHint} XLM
        </>
      )}
    </button>
  );
}
