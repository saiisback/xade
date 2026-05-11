"use client";

import { Delete } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

type Dir = "across" | "down";

const SIZE = 5;

// Word-square puzzle: rows and columns share the same five 5-letter words.
const SOLUTION = ["HEART", "EMBER", "ABUSE", "RESIN", "TREND"] as const;

const ACROSS_CLUES = [
  "Pump in your chest",
  "Glowing coal",
  "Mistreat",
  "Tree-sap product",
  "Latest fashion",
];
const DOWN_CLUES = [
  "Pump in your chest",
  "Glowing coal",
  "Mistreat",
  "Tree-sap product",
  "Latest fashion",
];

const KEY_ROWS: string[][] = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

type Sel = { y: number; x: number; dir: Dir };

function emptyGrid(): string[][] {
  return Array.from({ length: SIZE }, () => Array<string>(SIZE).fill(""));
}

function isComplete(g: string[][]): boolean {
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      if (g[y]![x] !== SOLUTION[y]![x]) return false;
    }
  }
  return true;
}

function nextCell(sel: Sel): Sel {
  if (sel.dir === "across") {
    if (sel.x + 1 < SIZE) return { ...sel, x: sel.x + 1 };
    return sel;
  }
  if (sel.y + 1 < SIZE) return { ...sel, y: sel.y + 1 };
  return sel;
}

function prevCell(sel: Sel): Sel {
  if (sel.dir === "across") {
    if (sel.x > 0) return { ...sel, x: sel.x - 1 };
    return sel;
  }
  if (sel.y > 0) return { ...sel, y: sel.y - 1 };
  return sel;
}

export function MiniCrosswordGame({ title, best }: { title: string; best: string }) {
  void title;
  const [grid, setGrid] = useState<string[][]>(() => emptyGrid());
  const [sel, setSel] = useState<Sel>({ y: 0, x: 0, dir: "across" });
  const [over, setOver] = useState(false);
  const overRef = useRef(false);
  const startedAtRef = useRef<number>(0);
  const [elapsed, setElapsed] = useState(0);

  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("mini-crossword");

  const reset = useCallback(() => {
    overRef.current = false;
    setOver(false);
    setGrid(emptyGrid());
    setSel({ y: 0, x: 0, dir: "across" });
    setElapsed(0);
    startedAtRef.current = performance.now();
    resetSubmission();
  }, [resetSubmission]);

  useEffect(() => {
    startedAtRef.current = performance.now();
  }, []);

  // Ticking timer for display while running
  useEffect(() => {
    if (over) return;
    const id = setInterval(() => {
      setElapsed(Math.floor((performance.now() - startedAtRef.current) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [over]);

  const computedScore = useMemo(() => {
    return Math.max(100, 3000 - elapsed * 10);
  }, [elapsed]);

  useEffect(() => {
    if (over && startedAtRef.current > 0) {
      const durationMs = performance.now() - startedAtRef.current;
      const elapsedSec = Math.floor(durationMs / 1000);
      const finalScore = Math.max(100, 3000 - elapsedSec * 10);
      submitRunScore(finalScore, durationMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const typeLetter = useCallback(
    (ch: string) => {
      if (overRef.current) return;
      const letter = ch.toUpperCase();
      if (!/^[A-Z]$/.test(letter)) return;
      setGrid((g) => {
        const next = g.map((r) => [...r]);
        next[sel.y]![sel.x] = letter;
        // Check win
        if (isComplete(next)) {
          overRef.current = true;
          setOver(true);
        }
        return next;
      });
      setSel((s) => nextCell(s));
    },
    [sel],
  );

  const backspace = useCallback(() => {
    if (overRef.current) return;
    setGrid((g) => {
      const next = g.map((r) => [...r]);
      if (next[sel.y]![sel.x]) {
        next[sel.y]![sel.x] = "";
        return next;
      }
      const back = prevCell(sel);
      next[back.y]![back.x] = "";
      setSel(back);
      return next;
    });
  }, [sel]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (overRef.current) return;
      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        typeLetter(e.key);
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        backspace();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setSel((s) => ({ ...s, dir: "across", x: Math.min(SIZE - 1, s.x + 1) }));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setSel((s) => ({ ...s, dir: "across", x: Math.max(0, s.x - 1) }));
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSel((s) => ({ ...s, dir: "down", y: Math.min(SIZE - 1, s.y + 1) }));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSel((s) => ({ ...s, dir: "down", y: Math.max(0, s.y - 1) }));
      } else if (e.key === " " || e.key === "Tab") {
        e.preventDefault();
        setSel((s) => ({ ...s, dir: s.dir === "across" ? "down" : "across" }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [typeLetter, backspace]);

  const onCellClick = (y: number, x: number) => {
    setSel((s) =>
      s.y === y && s.x === x ? { ...s, dir: s.dir === "across" ? "down" : "across" } : { y, x, dir: s.dir },
    );
  };

  const isHighlighted = (y: number, x: number) => {
    if (sel.dir === "across") return y === sel.y;
    return x === sel.x;
  };

  const currentClue =
    sel.dir === "across" ? ACROSS_CLUES[sel.y] : DOWN_CLUES[sel.x];
  const clueLabel = sel.dir === "across" ? `${sel.y + 1} across` : `${sel.x + 1} down`;

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud
        backHref="/games/mini-crossword"
        score={`${computedScore}`}
        best={best}
        scoreLabel="pts"
        onRestart={reset}
      />

      <div className="relative flex-1">
        <div className="mb-3 rounded-md border-brut border-ink-900 bg-card px-3 py-2 shadow-brut-sm">
          <p className="font-mono text-[9px] uppercase tracking-widest text-ink-400">
            {clueLabel}
          </p>
          <p className="mt-0.5 font-display text-base leading-tight tracking-display">
            {currentClue}
          </p>
        </div>

        <div
          className="relative mx-auto rounded-lg border-brut border-ink-900 bg-pastel-butter p-2 shadow-brut-lg"
          style={{ width: 320, maxWidth: "100%", aspectRatio: "1 / 1" }}
        >
          <div
            className="grid h-full w-full gap-1"
            style={{
              gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${SIZE}, minmax(0, 1fr))`,
            }}
          >
            {grid.flatMap((row, y) =>
              row.map((v, x) => {
                const selected = sel.y === y && sel.x === x;
                const inLine = isHighlighted(y, x);
                const bg = selected
                  ? "bg-cta text-cta-ink"
                  : inLine
                    ? "bg-pastel-sky"
                    : "bg-card";
                return (
                  <button
                    type="button"
                    key={`${y}-${x}`}
                    onClick={() => onCellClick(y, x)}
                    className={`relative flex items-center justify-center rounded-sm border-brut border-ink-900 font-display text-xl leading-none tracking-display ${bg}`}
                  >
                    {y === 0 && (
                      <span className="absolute left-0.5 top-0 font-mono text-[8px] text-ink-600">
                        {x + 1}
                      </span>
                    )}
                    {x === 0 && y !== 0 && (
                      <span className="absolute left-0.5 top-0 font-mono text-[8px] text-ink-600">
                        {y + 1}
                      </span>
                    )}
                    {v}
                  </button>
                );
              }),
            )}
          </div>
        </div>

        <div className="mx-auto mt-5 w-full max-w-[400px] space-y-1.5">
          {KEY_ROWS.map((row, i) => (
            <div
              key={i}
              className="flex justify-center gap-1"
              style={{ paddingLeft: i === 1 ? 12 : i === 2 ? 28 : 0, paddingRight: i === 1 ? 12 : i === 2 ? 28 : 0 }}
            >
              {row.map((ch) => (
                <button
                  type="button"
                  key={ch}
                  onClick={() => typeLetter(ch)}
                  className="h-10 flex-1 rounded-md border-brut border-ink-900 bg-card font-display text-sm uppercase tracking-display shadow-brut-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  {ch}
                </button>
              ))}
              {i === 2 && (
                <button
                  type="button"
                  onClick={backspace}
                  aria-label="Backspace"
                  className="inline-flex h-10 w-12 items-center justify-center rounded-md border-brut border-ink-900 bg-pastel-blush shadow-brut-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <Delete className="h-4 w-4" strokeWidth={2.25} />
                </button>
              )}
            </div>
          ))}
        </div>

        {over && (
          <GameOver
            score={`${Math.max(100, 3000 - elapsed * 10)}`}
            unit={`pts · ${Math.floor(elapsed / 60)}:${(elapsed % 60).toString().padStart(2, "0")}`}
            onRestart={reset}
            backHref="/games/mini-crossword"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}
