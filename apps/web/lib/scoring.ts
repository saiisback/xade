/**
 * Per-game score validation + points conversion. Single source of truth used
 * by both the server action and any future replay validator.
 *
 * `maxScore` and `minDurationMs` are deliberately generous — they're sanity
 * caps to bound abuse, not tight gameplay limits. Real anti-cheat is Phase 2.
 */
export type GameScoreRule = {
  /** Max plausible score in a single run. Anything higher is rejected. */
  maxScore: number;
  /** Min duration for a non-trivial run, in ms. Below this = bot/spam. */
  minDurationMs: number;
  /** Max points credited per run, regardless of score. */
  maxPointsPerRun: number;
  /** score → points. */
  toPoints: (score: number) => number;
};

const RULES: Record<string, GameScoreRule> = {
  stack: {
    maxScore: 100_000,
    minDurationMs: 1_500,
    maxPointsPerRun: 1_000,
    // Stack scores are small (~1 per drop, +bonus). Multiply so a 50-floor
    // run feels meaningful in the leaderboard.
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s * 5))),
  },
  snake: {
    maxScore: 100_000,
    minDurationMs: 2_000,
    maxPointsPerRun: 1_000,
    // Snake scores already step by 10 per pellet — keep it 1:1 capped.
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s))),
  },
  "2048": {
    maxScore: 200_000,
    minDurationMs: 3_000,
    maxPointsPerRun: 1_000,
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s / 8))),
  },
  reflex: {
    // Score submitted is already a points-equivalent: max(0, 1000 - medianMs).
    maxScore: 1_000,
    minDurationMs: 6_000,
    maxPointsPerRun: 1_000,
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s))),
  },
  "bubble-pop": {
    maxScore: 50_000,
    minDurationMs: 3_000,
    maxPointsPerRun: 1_000,
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s / 2))),
  },
  "mini-crossword": {
    maxScore: 3_000,
    minDurationMs: 5_000,
    maxPointsPerRun: 1_000,
    toPoints: (s) => Math.min(1_000, Math.max(0, Math.floor(s))),
  },
};

export function getScoreRule(gameSlug: string): GameScoreRule | null {
  return RULES[gameSlug] ?? null;
}

export type ValidatedRun = {
  ok: true;
  points: number;
} | {
  ok: false;
  error: "unknown_game" | "score_out_of_bounds" | "duration_too_short";
};

export function validateRun(
  gameSlug: string,
  score: number,
  durationMs: number,
): ValidatedRun {
  const rule = getScoreRule(gameSlug);
  if (!rule) return { ok: false, error: "unknown_game" };
  if (!Number.isFinite(score) || score < 0 || score > rule.maxScore) {
    return { ok: false, error: "score_out_of_bounds" };
  }
  if (!Number.isFinite(durationMs) || durationMs < rule.minDurationMs) {
    return { ok: false, error: "duration_too_short" };
  }
  return { ok: true, points: rule.toPoints(score) };
}
