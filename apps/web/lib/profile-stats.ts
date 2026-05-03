import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import {
  gamePersonalBest,
  payoutHistory,
  weeklyPoints,
} from "@xade/db/schema";
import { getDb } from "@/lib/db";
import { currentWeekIndex } from "@/lib/week";
import { getGame } from "@/lib/games";

export type ProfileBest = {
  gameSlug: string;
  gameTitle: string;
  bestScore: number;
};

export type ProfileStats = {
  lifetimePoints: number;
  weeklyPoints: number;
  weekIndex: number;
  streakWeeks: number;
  bests: ProfileBest[];
  lifetimePayoutStroops: number;
};

/**
 * Aggregates a profile's playable stats from the run/weekly_points/PB tables.
 * Cheap to call on every profile render — three indexed queries in parallel.
 */
export async function getProfileStats(
  userId: string,
  lifetimePointsFromProfile: number,
): Promise<ProfileStats> {
  const db = getDb();
  const week = currentWeekIndex();

  if (!db) {
    return {
      lifetimePoints: lifetimePointsFromProfile,
      weeklyPoints: 0,
      weekIndex: week,
      streakWeeks: 0,
      bests: [],
      lifetimePayoutStroops: 0,
    };
  }

  const [weeklyRows, allWeekly, bestsRows, payoutRows] = await Promise.all([
    db
      .select({ points: weeklyPoints.points })
      .from(weeklyPoints)
      .where(and(eq(weeklyPoints.userId, userId), eq(weeklyPoints.weekIndex, week)))
      .limit(1),
    db
      .select({ weekIndex: weeklyPoints.weekIndex })
      .from(weeklyPoints)
      .where(eq(weeklyPoints.userId, userId))
      .orderBy(desc(weeklyPoints.weekIndex)),
    db
      .select({
        gameSlug: gamePersonalBest.gameSlug,
        bestScore: gamePersonalBest.bestScore,
      })
      .from(gamePersonalBest)
      .where(eq(gamePersonalBest.userId, userId))
      .orderBy(desc(gamePersonalBest.bestScore)),
    db
      .select({ total: sql<number>`coalesce(sum(${payoutHistory.amountStroops}), 0)::bigint` })
      .from(payoutHistory)
      .where(eq(payoutHistory.userId, userId)),
  ]);

  // Streak = consecutive weeks with points ending at the current week.
  let streak = 0;
  let cursor = week;
  for (const row of allWeekly) {
    if (row.weekIndex === cursor) {
      streak++;
      cursor--;
    } else if (row.weekIndex < cursor) {
      break;
    }
  }

  const bests: ProfileBest[] = bestsRows.map((b) => ({
    gameSlug: b.gameSlug,
    gameTitle: getGame(b.gameSlug)?.title ?? b.gameSlug,
    bestScore: b.bestScore,
  }));

  return {
    lifetimePoints: lifetimePointsFromProfile,
    weeklyPoints: weeklyRows[0]?.points ?? 0,
    weekIndex: week,
    streakWeeks: streak,
    bests,
    lifetimePayoutStroops: Number(payoutRows[0]?.total ?? 0),
  };
}
