"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

type Grid = number[][];
type Dir = "up" | "down" | "left" | "right";

const SIZE = 4;

const TILE_BG: Record<number, string> = {
  0: "transparent",
  2: "#E0F7F1",
  4: "#DDF2FF",
  8: "#E8E1FF",
  16: "#FFE4D2",
  32: "#FFD9E4",
  64: "#FFF4C2",
  128: "#A8D8C4",
  256: "#8FB8F2",
  512: "#B89AE6",
  1024: "#F0A878",
  2048: "#0E0E12",
};

const TILE_INK: Record<number, string> = {
  1024: "#FFFFFF",
  2048: "#FFFFFF",
};

function emptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));
}

function clone(g: Grid): Grid {
  return g.map((row) => [...row]);
}

function addRandom(g: Grid): Grid {
  const empties: Array<[number, number]> = [];
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (g[y]![x] === 0) empties.push([y, x]);
    }
  }
  if (empties.length === 0) return g;
  const [y, x] = empties[Math.floor(Math.random() * empties.length)]!;
  const next = clone(g);
  next[y]![x] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const compact = row.filter((v) => v !== 0);
  let gained = 0;
  const merged: number[] = [];
  for (let i = 0; i < compact.length; i++) {
    if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
      const sum = compact[i]! * 2;
      merged.push(sum);
      gained += sum;
      i++;
    } else {
      merged.push(compact[i]!);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  const moved = merged.some((v, i) => v !== row[i]);
  return { row: merged, gained, moved };
}

function rotateCW(g: Grid): Grid {
  const out = emptyGrid();
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      out[x]![SIZE - 1 - y] = g[y]![x]!;
    }
  }
  return out;
}

function move(g: Grid, dir: Dir): { grid: Grid; gained: number; moved: boolean } {
  // Rotate so we always slide left, then rotate back.
  // left: 0 rotations; up: 3 CW; right: 2 CW; down: 1 CW
  const rotations: Record<Dir, number> = { left: 0, up: 3, right: 2, down: 1 };
  let work = g;
  const r = rotations[dir];
  for (let i = 0; i < r; i++) work = rotateCW(work);
  let gained = 0;
  let moved = false;
  const next = work.map((row) => {
    const res = slideRowLeft(row);
    gained += res.gained;
    if (res.moved) moved = true;
    return res.row;
  });
  let out = next;
  const back = (4 - r) % 4;
  for (let i = 0; i < back; i++) out = rotateCW(out);
  return { grid: out, gained, moved };
}

function hasMoves(g: Grid): boolean {
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (g[y]![x] === 0) return true;
      if (x + 1 < SIZE && g[y]![x] === g[y]![x + 1]) return true;
      if (y + 1 < SIZE && g[y]![x] === g[y + 1]![x]) return true;
    }
  }
  return false;
}

export function Game2048({ title, best }: { title: string; best: string }) {
  void title;
  const [grid, setGrid] = useState<Grid>(() => addRandom(addRandom(emptyGrid())));
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const overRef = useRef(false);
  const startedAtRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("2048");

  const reset = useCallback(() => {
    overRef.current = false;
    setOver(false);
    setScore(0);
    setGrid(addRandom(addRandom(emptyGrid())));
    startedAtRef.current = performance.now();
    resetSubmission();
  }, [resetSubmission]);

  const tryMove = useCallback((dir: Dir) => {
    if (overRef.current) return;
    setGrid((g) => {
      const res = move(g, dir);
      if (!res.moved) return g;
      const withTile = addRandom(res.grid);
      setScore((s) => s + res.gained);
      if (!hasMoves(withTile)) {
        overRef.current = true;
        setOver(true);
      }
      return withTile;
    });
  }, []);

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.code) {
        case "ArrowUp":
        case "KeyW":
          e.preventDefault();
          tryMove("up");
          break;
        case "ArrowDown":
        case "KeyS":
          e.preventDefault();
          tryMove("down");
          break;
        case "ArrowLeft":
        case "KeyA":
          e.preventDefault();
          tryMove("left");
          break;
        case "ArrowRight":
        case "KeyD":
          e.preventDefault();
          tryMove("right");
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tryMove]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      tryMove(dx > 0 ? "right" : "left");
    } else {
      tryMove(dy > 0 ? "down" : "up");
    }
    touchStartRef.current = null;
  };

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud backHref="/games/2048" score={score} best={best} onRestart={reset} />

      <div className="relative flex-1">
        <div
          className="relative mx-auto rounded-lg border-brut border-ink-900 bg-pastel-sky p-3 shadow-brut-lg"
          style={{ width: 360, maxWidth: "100%", aspectRatio: "1 / 1" }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div
            className="grid h-full w-full gap-2"
            style={{
              gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))`,
              touchAction: "none",
            }}
          >
            {grid.flatMap((row, y) =>
              row.map((v, x) => (
                <div
                  key={`${y}-${x}`}
                  className="flex items-center justify-center rounded-md border-brut border-ink-900 font-display leading-none tracking-display"
                  style={{
                    background: TILE_BG[v] ?? "#0E0E12",
                    color: TILE_INK[v] ?? "#0E0E12",
                    fontSize: v >= 1024 ? "1.25rem" : v >= 128 ? "1.5rem" : "1.75rem",
                  }}
                >
                  {v === 0 ? "" : v}
                </div>
              )),
            )}
          </div>
        </div>

        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-ink-400">
          swipe or arrow keys
        </p>

        {over && (
          <GameOver
            score={score}
            unit="points"
            onRestart={reset}
            backHref="/games/2048"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}
