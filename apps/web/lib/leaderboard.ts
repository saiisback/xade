import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { gamePersonalBest, profile, weeklyPoints } from "@xade/db/schema";
import { getDb } from "@/lib/db";
import { currentWeekIndex } from "@/lib/week";

export type LeaderRow = {
  rank: number;
  userId: string;
  handle: string;
  displayName: string | null;
  mascotId: string;
  pastelTone: string;
  score: number;
  /** label for the score column — "pts" globally, raw best for per-game */
  scoreLabel: string;
};

/**
 * Global weekly leaderboard. Ranks users by `weeklyPoints` for the current
 * Sunday-week. Skips users without a profile (i.e. didn't finish onboarding).
 */
export async function getGlobalWeeklyLeaderboard(limit = 100): Promise<LeaderRow[]> {
  const db = getDb();
  if (!db) return [];

  const week = currentWeekIndex();

  const rows = await db
    .select({
      userId: weeklyPoints.userId,
      points: weeklyPoints.points,
      handle: profile.handle,
      displayName: profile.displayName,
      mascotId: profile.mascotId,
      pastelTone: profile.pastelTone,
    })
    .from(weeklyPoints)
    .innerJoin(profile, eq(profile.userId, weeklyPoints.userId))
    .where(eq(weeklyPoints.weekIndex, week))
    .orderBy(desc(weeklyPoints.points))
    .limit(limit);

  return rows.map((r, i) => ({
    rank: i + 1,
    userId: r.userId,
    handle: r.handle,
    displayName: r.displayName,
    mascotId: r.mascotId,
    pastelTone: r.pastelTone,
    score: r.points,
    scoreLabel: "pts",
  }));
}

/**
 * Per-game leaderboard: top personal-bests for a single game, all-time.
 */
export async function getGameLeaderboard(
  gameSlug: string,
  limit = 100,
): Promise<LeaderRow[]> {
  const db = getDb();
  if (!db) return [];

  const rows = await db
    .select({
      userId: gamePersonalBest.userId,
      bestScore: gamePersonalBest.bestScore,
      handle: profile.handle,
      displayName: profile.displayName,
      mascotId: profile.mascotId,
      pastelTone: profile.pastelTone,
    })
    .from(gamePersonalBest)
    .innerJoin(profile, eq(profile.userId, gamePersonalBest.userId))
    .where(eq(gamePersonalBest.gameSlug, gameSlug))
    .orderBy(desc(gamePersonalBest.bestScore))
    .limit(limit);

  return rows.map((r, i) => ({
    rank: i + 1,
    userId: r.userId,
    handle: r.handle,
    displayName: r.displayName,
    mascotId: r.mascotId,
    pastelTone: r.pastelTone,
    score: r.bestScore,
    scoreLabel: "best",
  }));
}

/**
 * Cheap aggregate for the games index page.
 */
export async function getPlayersThisWeekByGame(): Promise<Record<string, number>> {
  const db = getDb();
  if (!db) return {};

  const week = currentWeekIndex();

  const rows = await db.execute<{ game_slug: string; players: number }>(
    sql`select game_slug, count(distinct user_id)::int as players
        from "run"
        where week_index = ${week}
        group by game_slug`,
  );

  const out: Record<string, number> = {};
  for (const r of rows) out[r.game_slug] = Number(r.players);
  return out;
}

export async function getPlayersThisWeek(gameSlug: string): Promise<number> {
  const db = getDb();
  if (!db) return 0;

  const week = currentWeekIndex();

  const rows = await db.execute<{ players: number }>(
    sql`select count(distinct user_id)::int as players
        from "run"
        where week_index = ${week} and game_slug = ${gameSlug}`,
  );
  return Number(rows[0]?.players ?? 0);
}
