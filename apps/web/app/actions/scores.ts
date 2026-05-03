"use server";

import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import {
  gamePersonalBest,
  payoutHistory,
  profile,
  run,
  user,
  weeklyPoints,
} from "@xade/db/schema";
import { getDb } from "@/lib/db";
import { getPrivySession } from "@/lib/auth/session";
import { validateRun } from "@/lib/scoring";
import { currentWeekIndex } from "@/lib/week";
import { payoutToUser, submitOnchainReceipt } from "@/lib/stellar/onchain";

/**
 * Welcome bonus paid on a player's first game-over. Uses
 * payoutHistory.weekIndex = 0 as a sentinel; the unique index on
 * (weekIndex, userId) makes it impossible to double-pay.
 */
const WELCOME_BONUS_STROOPS = 5_000_000; // 0.5 XLM
const WELCOME_BONUS_WEEK = 0;

const inputSchema = z.object({
  gameSlug: z.string().min(1).max(32),
  score: z.number().int().nonnegative(),
  durationMs: z.number().int().positive(),
  clientNonce: z.string().min(8).max(64),
});

export type SubmitScoreInput = z.infer<typeof inputSchema>;

export type SubmitScoreResult =
  | {
      ok: true;
      runId: string;
      weekIndex: number;
      points: number;
      isNewBest: boolean;
      previousBest: number | null;
      onchain: { txHash: string; explorerUrl: string } | null;
      welcomeBonus: {
        amountStroops: number;
        txHash: string;
        explorerUrl: string;
      } | null;
    }
  | { ok: false; error: string };

/**
 * Persists a finished game run. Idempotent on `clientNonce` so a network
 * retry won't double-count points. Updates four things in one transaction:
 *   1. `run` row (canonical event log)
 *   2. `weekly_points` (denormalized leaderboard target)
 *   3. `game_personal_best` (only if new score > prior)
 *   4. `profile.lifetime_points` increment
 *
 * After the DB commits, kicks off a fire-and-forget on-chain receipt
 * (1-stroop sponsor→user payment with score in memo). The user's score
 * is logged regardless — the explorer hash is a bonus.
 */
export async function submitScore(input: SubmitScoreInput): Promise<SubmitScoreResult> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  const session = await getPrivySession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  const validated = validateRun(parsed.data.gameSlug, parsed.data.score, parsed.data.durationMs);
  if (!validated.ok) return { ok: false, error: validated.error };

  const me = await db.query.user.findFirst({
    where: eq(user.privyId, session.userId),
  });
  if (!me) return { ok: false, error: "user_not_found" };

  const weekIndex = currentWeekIndex();
  const points = validated.points;

  const existing = await db.query.run.findFirst({
    where: eq(run.clientNonce, parsed.data.clientNonce),
  });
  if (existing) {
    return {
      ok: true,
      runId: existing.id,
      weekIndex: existing.weekIndex,
      points: existing.points,
      isNewBest: false,
      previousBest: null,
      onchain: null,
      welcomeBonus: null,
    };
  }

  const dbResult = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(run)
      .values({
        userId: me.id,
        gameSlug: parsed.data.gameSlug,
        score: parsed.data.score,
        points,
        durationMs: parsed.data.durationMs,
        clientNonce: parsed.data.clientNonce,
        weekIndex,
      })
      .returning({ id: run.id });

    const runId = inserted[0]!.id;

    await tx
      .insert(weeklyPoints)
      .values({ userId: me.id, weekIndex, points, runs: 1 })
      .onConflictDoUpdate({
        target: [weeklyPoints.userId, weeklyPoints.weekIndex],
        set: {
          points: sql`${weeklyPoints.points} + ${points}`,
          runs: sql`${weeklyPoints.runs} + 1`,
          updatedAt: new Date(),
        },
      });

    const prior = await tx.query.gamePersonalBest.findFirst({
      where: and(
        eq(gamePersonalBest.userId, me.id),
        eq(gamePersonalBest.gameSlug, parsed.data.gameSlug),
      ),
    });

    let isNewBest = false;
    if (!prior || parsed.data.score > prior.bestScore) {
      isNewBest = true;
      await tx
        .insert(gamePersonalBest)
        .values({
          userId: me.id,
          gameSlug: parsed.data.gameSlug,
          bestScore: parsed.data.score,
          bestRunId: runId,
        })
        .onConflictDoUpdate({
          target: [gamePersonalBest.userId, gamePersonalBest.gameSlug],
          set: {
            bestScore: parsed.data.score,
            bestRunId: runId,
            achievedAt: new Date(),
          },
        });
    }

    await tx
      .update(profile)
      .set({
        lifetimePoints: sql`${profile.lifetimePoints} + ${points}`,
        updatedAt: new Date(),
      })
      .where(eq(profile.userId, me.id));

    return { runId, isNewBest, previousBest: prior?.bestScore ?? null };
  });

  let onchain: { txHash: string; explorerUrl: string } | null = null;
  let welcomeBonus: {
    amountStroops: number;
    txHash: string;
    explorerUrl: string;
  } | null = null;

  if (me.walletPublic) {
    // Welcome bonus check: any prior payoutHistory row at the sentinel week
    // means we already paid this user the bonus. Otherwise, fire 0.5 XLM
    // and skip the per-run receipt — one tx per game-over, max.
    const prior = await db
      .select({ id: payoutHistory.id })
      .from(payoutHistory)
      .where(
        and(
          eq(payoutHistory.userId, me.id),
          eq(payoutHistory.weekIndex, WELCOME_BONUS_WEEK),
        ),
      )
      .limit(1);

    if (prior.length === 0) {
      try {
        const wb = await payoutToUser({
          destinationPublic: me.walletPublic,
          amountStroops: WELCOME_BONUS_STROOPS,
          memo: "xade:welcome",
        });
        if (wb.ok) {
          try {
            await db.insert(payoutHistory).values({
              userId: me.id,
              weekIndex: WELCOME_BONUS_WEEK,
              amountStroops: WELCOME_BONUS_STROOPS,
              txHash: wb.txHash,
              network: wb.network,
            });
          } catch {
            /* unique-key race — another submit beat us; tx still landed */
          }
          welcomeBonus = {
            amountStroops: WELCOME_BONUS_STROOPS,
            txHash: wb.txHash,
            explorerUrl: wb.explorerUrl,
          };
          onchain = { txHash: wb.txHash, explorerUrl: wb.explorerUrl };
          await db
            .update(run)
            .set({ onchainTxHash: wb.txHash, onchainNetwork: wb.network })
            .where(eq(run.id, dbResult.runId));
        }
      } catch {
        /* welcome bonus best-effort; user can still play */
      }
    } else {
      // Returning player — emit the standard per-run 1-stroop receipt.
      try {
        const receipt = await submitOnchainReceipt({
          userPublic: me.walletPublic,
          gameSlug: parsed.data.gameSlug,
          score: parsed.data.score,
          runId: dbResult.runId,
        });
        if (receipt.ok) {
          onchain = { txHash: receipt.txHash, explorerUrl: receipt.explorerUrl };
          await db
            .update(run)
            .set({
              onchainTxHash: receipt.txHash,
              onchainNetwork: receipt.network,
            })
            .where(eq(run.id, dbResult.runId));
        }
      } catch {
        /* off-chain run still counts */
      }
    }
  }

  return {
    ok: true,
    runId: dbResult.runId,
    weekIndex,
    points,
    isNewBest: dbResult.isNewBest,
    previousBest: dbResult.previousBest,
    onchain,
    welcomeBonus,
  };
}
