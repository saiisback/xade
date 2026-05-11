"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

const COLS = 8;
const ROWS = 10;

const COLORS = ["#E0F7F1", "#FFD9E4", "#E8E1FF", "#FFF4C2", "#DDF2FF"] as const;
type Cell = number; // index into COLORS, or -1 for empty

function randomBoard(): Cell[][] {
  const out: Cell[][] = [];
  for (let y = 0; y < ROWS; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < COLS; x++) {
      row.push(Math.floor(Math.random() * COLORS.length));
    }
    out.push(row);
  }
  return out;
}

function clone(b: Cell[][]): Cell[][] {
  return b.map((row) => [...row]);
}

function floodFill(b: Cell[][], sy: number, sx: number): Array<[number, number]> {
  const target = b[sy]?.[sx];
  if (target == null || target === -1) return [];
  const seen = new Set<string>();
  const stack: Array<[number, number]> = [[sy, sx]];
  const cluster: Array<[number, number]> = [];
  while (stack.length) {
    const [y, x] = stack.pop()!;
    const key = `${y},${x}`;
    if (seen.has(key)) continue;
    if (y < 0 || y >= ROWS || x < 0 || x >= COLS) continue;
    if (b[y]![x] !== target) continue;
    seen.add(key);
    cluster.push([y, x]);
    stack.push([y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]);
  }
  return cluster;
}

function applyGravity(b: Cell[][]): Cell[][] {
  const out = Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(-1));
  for (let x = 0; x < COLS; x++) {
    const colVals: Cell[] = [];
    for (let y = ROWS - 1; y >= 0; y--) {
      if (b[y]![x] !== -1) colVals.push(b[y]![x]!);
    }
    for (let i = 0; i < colVals.length; i++) {
      out[ROWS - 1 - i]![x] = colVals[i]!;
    }
  }
  // Collapse empty columns to the left
  const nonEmpty: Cell[][] = [];
  for (let x = 0; x < COLS; x++) {
    const col: Cell[] = [];
    for (let y = 0; y < ROWS; y++) col.push(out[y]![x]!);
    if (col.some((v) => v !== -1)) nonEmpty.push(col);
  }
  const final = Array.from({ length: ROWS }, () => Array<Cell>(COLS).fill(-1));
  for (let cx = 0; cx < nonEmpty.length; cx++) {
    for (let y = 0; y < ROWS; y++) {
      final[y]![cx] = nonEmpty[cx]![y]!;
    }
  }
  return final;
}

function hasMoves(b: Cell[][]): boolean {
  const seen = new Set<string>();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (b[y]![x] === -1) continue;
      const key = `${y},${x}`;
      if (seen.has(key)) continue;
      const cluster = floodFill(b, y, x);
      for (const [cy, cx] of cluster) seen.add(`${cy},${cx}`);
      if (cluster.length >= 2) return true;
    }
  }
  return false;
}

export function BubblePopGame({ title, best }: { title: string; best: string }) {
  void title;
  const [board, setBoard] = useState<Cell[][]>(() => randomBoard());
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const overRef = useRef(false);
  const startedAtRef = useRef<number>(0);

  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("bubble-pop");

  const reset = useCallback(() => {
    overRef.current = false;
    setOver(false);
    setScore(0);
    setBoard(randomBoard());
    startedAtRef.current = performance.now();
    resetSubmission();
  }, [resetSubmission]);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (over && startedAtRef.current > 0) {
      const durationMs = performance.now() - startedAtRef.current;
      submitRunScore(score, durationMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const popAt = useCallback((y: number, x: number) => {
    if (overRef.current) return;
    setBoard((b) => {
      const cluster = floodFill(b, y, x);
      if (cluster.length < 2) return b;
      const next = clone(b);
      for (const [cy, cx] of cluster) next[cy]![cx] = -1;
      const gravified = applyGravity(next);
      const gained = cluster.length * (cluster.length - 1);
      setScore((s) => {
        const cleared = gravified.every((row) => row.every((v) => v === -1));
        return s + gained + (cleared ? 500 : 0);
      });
      if (!hasMoves(gravified)) {
        overRef.current = true;
        setOver(true);
      }
      return gravified;
    });
  }, []);

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud backHref="/games/bubble-pop" score={score} best={best} onRestart={reset} />

      <div className="relative flex-1">
        <div
          className="relative mx-auto rounded-lg border-brut border-ink-900 bg-pastel-blush p-2 shadow-brut-lg"
          style={{ width: 360, maxWidth: "100%", aspectRatio: `${COLS} / ${ROWS}` }}
        >
          <div
            className="grid h-full w-full gap-1"
            style={{
              gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
            }}
          >
            {board.flatMap((row, y) =>
              row.map((v, x) => (
                <button
                  type="button"
                  key={`${y}-${x}`}
                  onClick={() => v !== -1 && popAt(y, x)}
                  disabled={v === -1}
                  aria-label={v === -1 ? "empty" : `bubble color ${v}`}
                  className="rounded-full border-brut border-ink-900 transition-transform duration-micro ease-squish disabled:opacity-0 active:scale-90"
                  style={{
                    background: v === -1 ? "transparent" : COLORS[v],
                    boxShadow: v === -1 ? "none" : "2px 2px 0 0 #0E0E12",
                  }}
                />
              )),
            )}
          </div>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-ink-400">
          tap clusters of 2+ · bigger groups score higher
        </p>

        {over && (
          <GameOver
            score={score}
            unit="points"
            onRestart={reset}
            backHref="/games/bubble-pop"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}
