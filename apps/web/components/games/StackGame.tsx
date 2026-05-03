"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

type Block = {
  x: number;
  y: number;
  w: number;
  fill: string;
};

const PASTELS = [
  "#E0F7F1",
  "#E8E1FF",
  "#DDF2FF",
  "#FFE4D2",
  "#FFF4C2",
  "#FFD9E4",
];

const BOARD_W = 360;
const BOARD_H = 560;
const BLOCK_H = 28;
const BASE_W = 200;
const START_SPEED = 2.4;
const SPEED_RAMP = 0.12;

export function StackGame({ title, best }: { title: string; best: string }) {
  void title;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stackRef = useRef<Block[]>([]);
  const movingRef = useRef<{ x: number; w: number; dir: 1 | -1; speed: number } | null>(null);
  const cameraRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dropRef = useRef<() => void>(() => {});
  const startedAtRef = useRef<number>(0);

  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const overRef = useRef(false);
  // Destructure so dep arrays see stable inner callbacks instead of the
  // hook's fresh wrapper object — otherwise the setup effect re-runs every
  // render and pegs us into an update loop.
  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("stack");

  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, BOARD_W, BOARD_H);

    // dotted background grid
    ctx.fillStyle = "#0E0E12";
    for (let gx = 12; gx < BOARD_W; gx += 24) {
      for (let gy = 12; gy < BOARD_H; gy += 24) {
        ctx.globalAlpha = 0.08;
        ctx.fillRect(gx, gy, 1.5, 1.5);
      }
    }
    ctx.globalAlpha = 1;

    const cam = cameraRef.current;

    // stacked blocks
    for (const b of stackRef.current) {
      const sy = b.y - cam;
      if (sy < -BLOCK_H || sy > BOARD_H) continue;
      // shadow
      ctx.fillStyle = "#0E0E12";
      ctx.fillRect(b.x + 4, sy + 4, b.w, BLOCK_H);
      // fill
      ctx.fillStyle = b.fill;
      ctx.fillRect(b.x, sy, b.w, BLOCK_H);
      // border
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#0E0E12";
      ctx.strokeRect(b.x + 0.75, sy + 0.75, b.w - 1.5, BLOCK_H - 1.5);
    }

    // moving block
    const mv = movingRef.current;
    if (mv && !overRef.current) {
      const top = stackRef.current[stackRef.current.length - 1]!;
      const sy = top.y - cam - BLOCK_H - 4;
      ctx.fillStyle = "#0E0E12";
      ctx.fillRect(mv.x + 4, sy + 4, mv.w, BLOCK_H);
      ctx.fillStyle = top.fill === PASTELS[0] ? PASTELS[1]! : PASTELS[0]!;
      ctx.fillRect(mv.x, sy, mv.w, BLOCK_H);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#0E0E12";
      ctx.strokeRect(mv.x + 0.75, sy + 0.75, mv.w - 1.5, BLOCK_H - 1.5);
    }
  }, []);

  const tick = useCallback(() => {
    const mv = movingRef.current;
    if (mv && !overRef.current) {
      mv.x += mv.dir * mv.speed;
      if (mv.x <= 0) {
        mv.x = 0;
        mv.dir = 1;
      } else if (mv.x + mv.w >= BOARD_W) {
        mv.x = BOARD_W - mv.w;
        mv.dir = -1;
      }
    }
    // ease camera toward target (top of stack stays ~middle)
    const top = stackRef.current[stackRef.current.length - 1];
    if (top) {
      const target = top.y - BOARD_H * 0.55;
      cameraRef.current += (target - cameraRef.current) * 0.08;
    }
    draw();
    rafRef.current = requestAnimationFrame(tick);
  }, [draw]);

  const reset = useCallback(() => {
    overRef.current = false;
    setOver(false);
    setScore(0);
    cameraRef.current = 0;
    startedAtRef.current = performance.now();
    resetSubmission();
    const baseY = BOARD_H - BLOCK_H - 40;
    stackRef.current = [
      {
        x: (BOARD_W - BASE_W) / 2,
        y: baseY,
        w: BASE_W,
        fill: PASTELS[0]!,
      },
    ];
    movingRef.current = {
      x: 0,
      w: BASE_W,
      dir: 1,
      speed: START_SPEED,
    };
  }, [resetSubmission]);

  useEffect(() => {
    if (over && startedAtRef.current > 0) {
      const durationMs = performance.now() - startedAtRef.current;
      submitRunScore(score, durationMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const drop = useCallback(() => {
    if (overRef.current) return;
    const mv = movingRef.current;
    const top = stackRef.current[stackRef.current.length - 1];
    if (!mv || !top) return;

    const left = Math.max(mv.x, top.x);
    const right = Math.min(mv.x + mv.w, top.x + top.w);
    const overlap = right - left;

    if (overlap <= 0) {
      // miss — game over
      stackRef.current.push({
        x: mv.x,
        y: top.y - BLOCK_H - 4,
        w: mv.w,
        fill: "#FFD9E4",
      });
      overRef.current = true;
      setOver(true);
      movingRef.current = null;
      return;
    }

    const newBlock: Block = {
      x: left,
      y: top.y - BLOCK_H - 4,
      w: overlap,
      fill: PASTELS[(stackRef.current.length) % PASTELS.length]!,
    };
    stackRef.current.push(newBlock);

    setScore((s) => s + 1 + Math.round((overlap / mv.w) * 4));

    const nextSpeed = Math.min(7, START_SPEED + stackRef.current.length * SPEED_RAMP);
    movingRef.current = {
      x: 0,
      w: overlap,
      dir: 1,
      speed: nextSpeed,
    };
  }, []);

  // keep latest drop in a ref so listeners don't churn
  useEffect(() => {
    dropRef.current = drop;
  }, [drop]);

  // setup canvas + start loop
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = BOARD_W * dpr;
    c.height = BOARD_H * dpr;

    reset();
    rafRef.current = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        dropRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reset, tick]);

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud
        backHref="/games/stack"
        score={score}
        best={best}
        onRestart={reset}
      />

      <div className="relative flex-1">
        <div
          className="relative mx-auto rounded-lg border-brut border-ink-900 bg-pastel-mint shadow-brut-lg"
          style={{ width: BOARD_W, maxWidth: "100%", aspectRatio: `${BOARD_W} / ${BOARD_H}` }}
        >
          <button
            type="button"
            onClick={() => dropRef.current()}
            aria-label="Drop block"
            className="absolute inset-0 h-full w-full cursor-pointer touch-manipulation select-none"
          >
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: "100%", display: "block" }}
            />
          </button>

          {!over && (
            <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-pill border-brut border-ink-900 bg-card px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-600">
              tap to drop
            </p>
          )}
        </div>

        {over && (
          <GameOver
            score={score}
            unit="floors"
            onRestart={reset}
            backHref="/games/stack"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}
