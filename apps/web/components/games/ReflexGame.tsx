"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

type Phase = "idle" | "waiting" | "ready" | "result" | "foul";

const ROUNDS = 5;
const MIN_WAIT_MS = 1200;
const MAX_WAIT_MS = 3500;
const FOUL_PENALTY_MS = 1000;

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  if (s.length % 2 === 0) return Math.round((s[mid - 1]! + s[mid]!) / 2);
  return s[mid]!;
}

export function ReflexGame({ title, best }: { title: string; best: string }) {
  void title;
  const [phase, setPhase] = useState<Phase>("idle");
  const [round, setRound] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [over, setOver] = useState(false);

  const greenAtRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAtRef = useRef<number>(0);
  const overRef = useRef(false);

  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("reflex");

  const clearArmed = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const arm = useCallback(() => {
    clearArmed();
    setPhase("waiting");
    const wait = MIN_WAIT_MS + Math.random() * (MAX_WAIT_MS - MIN_WAIT_MS);
    timeoutRef.current = setTimeout(() => {
      greenAtRef.current = performance.now();
      setPhase("ready");
    }, wait);
  }, []);

  const reset = useCallback(() => {
    clearArmed();
    overRef.current = false;
    setOver(false);
    setRound(0);
    setTimes([]);
    setLastMs(null);
    setPhase("idle");
    startedAtRef.current = performance.now();
    resetSubmission();
  }, [resetSubmission]);

  const startRun = useCallback(() => {
    setTimes([]);
    setRound(0);
    setLastMs(null);
    startedAtRef.current = performance.now();
    arm();
  }, [arm]);

  const handleTap = useCallback(() => {
    if (overRef.current) return;
    if (phase === "idle" || phase === "result" || phase === "foul") {
      // Start or move to next round
      if (phase === "idle") {
        startRun();
        return;
      }
      if (round >= ROUNDS) return;
      arm();
      return;
    }
    if (phase === "waiting") {
      // Tapped too early
      clearArmed();
      setLastMs(FOUL_PENALTY_MS);
      setTimes((t) => [...t, FOUL_PENALTY_MS]);
      setRound((r) => r + 1);
      setPhase("foul");
      return;
    }
    if (phase === "ready") {
      const dt = Math.max(1, Math.round(performance.now() - greenAtRef.current));
      setLastMs(dt);
      setTimes((t) => [...t, dt]);
      setRound((r) => r + 1);
      setPhase("result");
    }
  }, [phase, round, arm, startRun]);

  // Finish when ROUNDS completed
  useEffect(() => {
    if (round >= ROUNDS && times.length === ROUNDS && !overRef.current) {
      overRef.current = true;
      setOver(true);
    }
  }, [round, times.length]);

  useEffect(() => {
    if (over && startedAtRef.current > 0) {
      const med = median(times);
      const submittedScore = Math.max(0, 1000 - med);
      const durationMs = performance.now() - startedAtRef.current;
      submitRunScore(submittedScore, durationMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        handleTap();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      clearArmed();
    };
  }, [handleTap]);

  const medMs = times.length ? median(times) : 0;
  const submittedScore = times.length ? Math.max(0, 1000 - medMs) : 0;

  const cardBg =
    phase === "ready"
      ? "bg-pastel-mint"
      : phase === "waiting"
        ? "bg-pastel-blush"
        : phase === "foul"
          ? "bg-danger/20"
          : "bg-pastel-peach";

  const message =
    phase === "idle"
      ? "tap to start"
      : phase === "waiting"
        ? "wait…"
        : phase === "ready"
          ? "TAP"
          : phase === "foul"
            ? "too early!"
            : `${lastMs}ms`;

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud
        backHref="/games/reflex"
        score={`${submittedScore}`}
        best={best}
        scoreLabel="pts"
        onRestart={reset}
      />

      <div className="relative flex-1">
        <button
          type="button"
          onClick={handleTap}
          aria-label="Reflex card"
          className={`relative mx-auto flex h-[420px] w-full max-w-[360px] touch-manipulation select-none flex-col items-center justify-center rounded-lg border-brut border-ink-900 shadow-brut-lg transition-colors duration-micro ease-squish ${cardBg}`}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
            round {Math.min(round + (phase === "result" || phase === "foul" ? 0 : 1), ROUNDS)} / {ROUNDS}
          </p>
          <p className="mt-4 font-display text-5xl leading-none tracking-display">
            {message}
          </p>
          {phase === "result" && round < ROUNDS && (
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-ink-600">
              tap for next
            </p>
          )}
          {phase === "foul" && round < ROUNDS && (
            <p className="mt-4 font-mono text-xs uppercase tracking-widest text-ink-600">
              +{FOUL_PENALTY_MS}ms · tap for next
            </p>
          )}
        </button>

        <div className="mx-auto mt-5 grid w-full max-w-[360px] grid-cols-5 gap-2">
          {Array.from({ length: ROUNDS }).map((_, i) => {
            const recorded = times[i];
            return (
              <div
                key={i}
                className="rounded-md border-brut border-ink-900 bg-card px-1 py-1.5 text-center"
              >
                <p className="font-mono text-[9px] uppercase tracking-widest text-ink-400 leading-none">
                  r{i + 1}
                </p>
                <p className="mt-1 font-display text-sm leading-none tracking-display tabular-nums">
                  {recorded == null ? "—" : `${recorded}`}
                </p>
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-ink-400">
          space / tap when it turns green
        </p>

        {over && (
          <GameOver
            score={`${submittedScore}`}
            unit={`pts · median ${medMs}ms`}
            onRestart={reset}
            backHref="/games/reflex"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}
