"use client";

import { Card } from "@xade/ui";
import { ExternalLink, Loader2, Play, Sparkles, Trophy } from "lucide-react";
import Link from "next/link";
import type { SubmissionStatus } from "@/lib/use-score-submission";

type Props = {
  score: number | string;
  unit: string;
  onRestart: () => void;
  backHref: string;
  submission?: SubmissionStatus;
};

export function GameOver({ score, unit, onRestart, backHref, submission }: Props) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-canvas/80 backdrop-blur-[2px]">
      <Card tone="butter" elevation="lg" padding="lg" className="w-[88%] max-w-[320px] text-center">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">run ended</p>
        <h2 className="mt-2 font-display text-4xl leading-none tracking-display">{score}</h2>
        <p className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-600">{unit}</p>

        <SubmissionLine submission={submission} />

        <div className="mt-5 flex flex-col gap-2">
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-pill border-brut border-ink-900 bg-cta px-6 font-sans text-base font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Play className="h-4 w-4" strokeWidth={2.5} fill="currentColor" />
            Play again
          </button>
          <Link
            href={backHref}
            className="inline-flex h-11 items-center justify-center rounded-pill border-brut border-ink-900 bg-card px-5 font-sans text-sm font-semibold text-ink-900 transition-all duration-micro ease-squish hover:bg-pastel-sky"
          >
            Back to game
          </Link>
        </div>
      </Card>
    </div>
  );
}

function SubmissionLine({ submission }: { submission?: SubmissionStatus }) {
  if (!submission || submission.status === "idle") {
    return (
      <div className="mt-5 flex items-center justify-center gap-2 text-ink-600">
        <Trophy className="h-4 w-4" strokeWidth={2.25} />
        <p className="text-xs">scoring this run…</p>
      </div>
    );
  }

  if (submission.status === "submitting") {
    return (
      <div className="mt-5 flex items-center justify-center gap-2 text-ink-600">
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.25} />
        <p className="text-xs">logging…</p>
      </div>
    );
  }

  if (submission.status === "error") {
    if (submission.reason === "unauthenticated") {
      return (
        <p className="mt-5 text-xs text-ink-600">
          sign in to save your scores
        </p>
      );
    }
    if (submission.reason === "db_not_configured") {
      return (
        <p className="mt-5 text-xs text-ink-600">
          score not saved · DB not configured
        </p>
      );
    }
    return (
      <p className="mt-5 text-xs text-danger">
        couldn&apos;t log run · {submission.reason.replace(/_/g, " ")}
      </p>
    );
  }

  // logged
  const { result } = submission;
  return (
    <div className="mt-5 space-y-2">
      <div className="flex items-center justify-center gap-2 text-ink-900">
        <Sparkles className="h-4 w-4" strokeWidth={2.25} />
        <p className="text-xs font-semibold">
          +{result.points} pts logged{result.isNewBest ? " · new best" : ""}
        </p>
      </div>

      {result.welcomeBonus && (
        <a
          href={result.welcomeBonus.explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-pastel-mint px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink-900 shadow-brut-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md transition-all duration-micro ease-squish"
        >
          🎉 +{(result.welcomeBonus.amountStroops / 10_000_000).toFixed(2)} XLM welcome
          <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.5} />
        </a>
      )}

      {!result.welcomeBonus && result.onchain && (
        <a
          href={result.onchain.explorerUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-pill border-brut border-ink-900 bg-pastel-sky px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-900 hover:bg-pastel-mint"
        >
          on-chain receipt
          <ExternalLink className="h-2.5 w-2.5" strokeWidth={2.5} />
        </a>
      )}
    </div>
  );
}
