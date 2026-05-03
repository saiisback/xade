"use client";

import { ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";

type Props = {
  backHref: string;
  score: number | string;
  best: string;
  scoreLabel?: string;
  onRestart: () => void;
};

export function GameHud({ backHref, score, best, scoreLabel = "score", onRestart }: Props) {
  return (
    <header className="mb-4 flex items-center justify-between gap-3">
      <Link
        href={backHref}
        className="inline-flex h-10 w-10 items-center justify-center rounded-pill border-brut border-ink-900 bg-card shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        aria-label="Exit game"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2.25} />
      </Link>

      <div className="flex flex-1 items-center justify-center gap-3">
        <div className="rounded-pill border-brut border-ink-900 bg-card px-3 py-1.5 shadow-brut-sm">
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink-400 leading-none">
            {scoreLabel}
          </p>
          <p className="mt-0.5 font-display text-base leading-none tracking-display tabular-nums">
            {score}
          </p>
        </div>
        <div className="rounded-pill border-brut border-ink-900 bg-pastel-butter px-3 py-1.5">
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink-400 leading-none">
            best
          </p>
          <p className="mt-0.5 font-display text-base leading-none tracking-display tabular-nums">
            {best}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRestart}
        className="inline-flex h-10 w-10 items-center justify-center rounded-pill border-brut border-ink-900 bg-card shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        aria-label="Restart"
      >
        <RotateCcw className="h-4 w-4" strokeWidth={2.25} />
      </button>
    </header>
  );
}
