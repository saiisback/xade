"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useScoreSubmission } from "@/lib/use-score-submission";
import { GameHud } from "./GameHud";
import { GameOver } from "./GameOver";

const COLS = 18;
const ROWS = 22;
const CELL = 20;
const BOARD_W = COLS * CELL;
const BOARD_H = ROWS * CELL;

type Vec = { x: number; y: number };
type Dir = "up" | "down" | "left" | "right";

const DIR_VEC: Record<Dir, Vec> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPP: Record<Dir, Dir> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

const STEP_MS_START = 140;
const STEP_MS_MIN = 70;

function randPellet(snake: Vec[]): Vec {
  while (true) {
    const p = {
      x: Math.floor(Math.random() * COLS),
      y: Math.floor(Math.random() * ROWS),
    };
    if (!snake.some((s) => s.x === p.x && s.y === p.y)) return p;
  }
}

export function SnakeGame({ title, best }: { title: string; best: string }) {
  void title;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const snakeRef = useRef<Vec[]>([]);
  const dirRef = useRef<Dir>("right");
  const queuedDirRef = useRef<Dir | null>(null);
  const pelletRef = useRef<Vec>({ x: 5, y: 5 });
  const lastStepRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const overRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const startedAtRef = useRef<number>(0);

  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  // Destructure stable inner callbacks — depending on the wrapper object
  // re-fires the setup effect every render and pegs us into an update loop.
  const {
    state: submissionState,
    submit: submitRunScore,
    reset: resetSubmission,
  } = useScoreSubmission("snake");

  const draw = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, BOARD_W, BOARD_H);

    // grid dots
    ctx.fillStyle = "#0E0E12";
    ctx.globalAlpha = 0.07;
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        ctx.fillRect(x * CELL + CELL / 2 - 0.75, y * CELL + CELL / 2 - 0.75, 1.5, 1.5);
      }
    }
    ctx.globalAlpha = 1;

    // pellet
    const p = pelletRef.current;
    ctx.fillStyle = "#0E0E12";
    ctx.fillRect(p.x * CELL + 4, p.y * CELL + 4, CELL - 4, CELL - 4);
    ctx.fillStyle = "#FFD9E4";
    ctx.fillRect(p.x * CELL + 3, p.y * CELL + 3, CELL - 4, CELL - 4);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#0E0E12";
    ctx.strokeRect(p.x * CELL + 3.75, p.y * CELL + 3.75, CELL - 5.5, CELL - 5.5);

    // snake
    const snake = snakeRef.current;
    for (let i = snake.length - 1; i >= 0; i--) {
      const seg = snake[i]!;
      const isHead = i === 0;
      // shadow
      ctx.fillStyle = "#0E0E12";
      ctx.fillRect(seg.x * CELL + 3, seg.y * CELL + 3, CELL - 2, CELL - 2);
      // fill
      ctx.fillStyle = isHead ? "#1A1A2E" : "#E8E1FF";
      ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 2, CELL - 2);
      // border
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#0E0E12";
      ctx.strokeRect(seg.x * CELL + 2.75, seg.y * CELL + 2.75, CELL - 3.5, CELL - 3.5);

      if (isHead) {
        // eye
        ctx.fillStyle = "#FFFFFF";
        const d = dirRef.current;
        const ex = seg.x * CELL + (d === "right" ? CELL - 7 : d === "left" ? 4 : CELL / 2 - 1.5);
        const ey = seg.y * CELL + (d === "down" ? CELL - 7 : d === "up" ? 4 : CELL / 2 - 1.5);
        ctx.fillRect(ex, ey, 3, 3);
      }
    }
  }, []);

  const step = useCallback(() => {
    if (overRef.current) return;
    const queued = queuedDirRef.current;
    if (queued && queued !== OPP[dirRef.current]) {
      dirRef.current = queued;
    }
    queuedDirRef.current = null;

    const v = DIR_VEC[dirRef.current];
    const head = snakeRef.current[0]!;
    const next: Vec = { x: head.x + v.x, y: head.y + v.y };

    if (next.x < 0 || next.x >= COLS || next.y < 0 || next.y >= ROWS) {
      overRef.current = true;
      setOver(true);
      return;
    }
    // self collision (ignore tail tip — it'll move away unless eating)
    const willEat = next.x === pelletRef.current.x && next.y === pelletRef.current.y;
    const body = willEat ? snakeRef.current : snakeRef.current.slice(0, -1);
    if (body.some((s) => s.x === next.x && s.y === next.y)) {
      overRef.current = true;
      setOver(true);
      return;
    }

    if (willEat) {
      snakeRef.current = [next, ...snakeRef.current];
      pelletRef.current = randPellet(snakeRef.current);
      setScore((s) => s + 10);
    } else {
      snakeRef.current = [next, ...snakeRef.current.slice(0, -1)];
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      const len = snakeRef.current.length;
      const stepMs = Math.max(STEP_MS_MIN, STEP_MS_START - (len - 4) * 3);
      if (now - lastStepRef.current >= stepMs) {
        lastStepRef.current = now;
        step();
      }
      draw();
      if (!overRef.current) rafRef.current = requestAnimationFrame(tick);
    },
    [draw, step],
  );

  const reset = useCallback(() => {
    overRef.current = false;
    setOver(false);
    setScore(0);
    snakeRef.current = [
      { x: 8, y: 11 },
      { x: 7, y: 11 },
      { x: 6, y: 11 },
      { x: 5, y: 11 },
    ];
    dirRef.current = "right";
    queuedDirRef.current = null;
    pelletRef.current = randPellet(snakeRef.current);
    lastStepRef.current = performance.now();
    startedAtRef.current = performance.now();
    resetSubmission();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [tick, resetSubmission]);

  useEffect(() => {
    if (over && startedAtRef.current > 0) {
      const durationMs = performance.now() - startedAtRef.current;
      submitRunScore(score, durationMs);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const queueDir = useCallback((d: Dir) => {
    if (d !== OPP[dirRef.current]) queuedDirRef.current = d;
  }, []);

  // setup canvas + listeners
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = BOARD_W * dpr;
    c.height = BOARD_H * dpr;

    reset();

    const onKey = (e: KeyboardEvent) => {
      switch (e.code) {
        case "ArrowUp":
        case "KeyW":
          e.preventDefault();
          queueDir("up");
          break;
        case "ArrowDown":
        case "KeyS":
          e.preventDefault();
          queueDir("down");
          break;
        case "ArrowLeft":
        case "KeyA":
          e.preventDefault();
          queueDir("left");
          break;
        case "ArrowRight":
        case "KeyD":
          e.preventDefault();
          queueDir("right");
          break;
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [reset, queueDir]);

  // touch swipe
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
      queueDir(dx > 0 ? "right" : "left");
    } else {
      queueDir(dy > 0 ? "down" : "up");
    }
    touchStartRef.current = null;
  };

  return (
    <main className="mx-auto flex min-h-[100dvh] max-w-[480px] flex-col px-5 pb-8 pt-6">
      <GameHud
        backHref="/games/snake"
        score={score}
        best={best}
        onRestart={reset}
      />

      <div className="relative flex-1">
        <div
          className="relative mx-auto rounded-lg border-brut border-ink-900 bg-pastel-lilac shadow-brut-lg"
          style={{
            width: BOARD_W,
            maxWidth: "100%",
            aspectRatio: `${BOARD_W} / ${BOARD_H}`,
          }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <canvas
            ref={canvasRef}
            style={{ width: "100%", height: "100%", display: "block", touchAction: "none" }}
          />
        </div>

        <div className="mx-auto mt-5 grid w-[180px] grid-cols-3 gap-2 select-none sm:hidden">
          <div />
          <DPad onClick={() => queueDir("up")} label="↑" />
          <div />
          <DPad onClick={() => queueDir("left")} label="←" />
          <div />
          <DPad onClick={() => queueDir("right")} label="→" />
          <div />
          <DPad onClick={() => queueDir("down")} label="↓" />
          <div />
        </div>

        <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-widest text-ink-400">
          swipe or arrow keys
        </p>

        {over && (
          <GameOver
            score={score}
            unit="points"
            onRestart={reset}
            backHref="/games/snake"
            submission={submissionState}
          />
        )}
      </div>
    </main>
  );
}

function DPad({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-12 w-12 items-center justify-center rounded-md border-brut border-ink-900 bg-card font-display text-lg leading-none shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
    >
      {label}
    </button>
  );
}
