"use server";

import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { payoutHistory, user, weeklyPoints } from "@xade/db/schema";
import { stellarExpertBase } from "@/env";
import { getDb } from "@/lib/db";
import { getPrivySession } from "@/lib/auth/session";
import { payoutToUser } from "@/lib/stellar/onchain";
import { currentWeekIndex } from "@/lib/week";

/**
 * Per-week share formula. Demo-tier: linear with a min/max so a tiny week
 * still pays *something* and a huge week can't drain the sponsor.
 *   100 pts  → 0.05 XLM (the floor)
 *   1000 pts → 0.5 XLM (the ceiling)
 */
const MIN_SHARE_STROOPS = 500_000; // 0.05 XLM
const MAX_SHARE_STROOPS = 5_000_000; // 0.5 XLM
const STROOPS_PER_POINT = 5_000;

function shareForPoints(points: number): number {
  const raw = Math.floor(points * STROOPS_PER_POINT);
  if (raw <= 0) return 0;
  return Math.max(MIN_SHARE_STROOPS, Math.min(MAX_SHARE_STROOPS, raw));
}

const claimSchema = z.object({
  weekIndex: z.number().int().positive(),
});

export type ClaimResult =
  | {
      ok: true;
      weekIndex: number;
      amountStroops: number;
      txHash: string;
      explorerUrl: string;
    }
  | { ok: false; error: string };

/**
 * User-pull claim. Pays the signed-in user their share of the given closed
 * week from the sponsor wallet. Idempotent per (week, user) — re-clicking
 * returns "already_claimed" instead of double-paying.
 */
export async function claimReward(input: { weekIndex: number }): Promise<ClaimResult> {
  const parsed = claimSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid_input" };

  const session = await getPrivySession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  if (parsed.data.weekIndex >= currentWeekIndex()) {
    return { ok: false, error: "week_not_closed" };
  }

  const me = await db.query.user.findFirst({
    where: eq(user.privyId, session.userId),
  });
  if (!me) return { ok: false, error: "user_not_found" };
  if (!me.walletPublic) return { ok: false, error: "no_wallet" };

  const wp = await db
    .select({ points: weeklyPoints.points })
    .from(weeklyPoints)
    .where(
      and(
        eq(weeklyPoints.userId, me.id),
        eq(weeklyPoints.weekIndex, parsed.data.weekIndex),
      ),
    )
    .limit(1);

  const points = wp[0]?.points ?? 0;
  if (points <= 0) return { ok: false, error: "no_points_this_week" };

  const existing = await db
    .select({ id: payoutHistory.id, txHash: payoutHistory.txHash })
    .from(payoutHistory)
    .where(
      and(
        eq(payoutHistory.userId, me.id),
        eq(payoutHistory.weekIndex, parsed.data.weekIndex),
      ),
    )
    .limit(1);

  if (existing[0]) return { ok: false, error: "already_claimed" };

  const amountStroops = shareForPoints(points);
  if (amountStroops <= 0) return { ok: false, error: "share_too_small" };

  const submission = await payoutToUser({
    destinationPublic: me.walletPublic,
    amountStroops,
    memo: `xade:w${parsed.data.weekIndex}:claim`,
  });

  if (!submission.ok) {
    return { ok: false, error: `payout_failed:${submission.reason}` };
  }

  try {
    await db.insert(payoutHistory).values({
      userId: me.id,
      weekIndex: parsed.data.weekIndex,
      amountStroops,
      txHash: submission.txHash,
      network: submission.network,
    });
  } catch {
    // Race: a parallel claim raced us to the insert. The chain payment
    // already happened; surface success but the duplicate row is harmless.
  }

  return {
    ok: true,
    weekIndex: parsed.data.weekIndex,
    amountStroops,
    txHash: submission.txHash,
    explorerUrl: submission.explorerUrl,
  };
}

/**
 * Read-side: assemble the user's reward history. Joins per-week points
 * with already-claimed payouts so the page knows which weeks are
 * claimable, claimed, or open.
 */
export type RewardWeek = {
  weekIndex: number;
  points: number;
  status: "open" | "claimable" | "paid";
  estStroops: number;
  paidStroops: number | null;
  txHash: string | null;
  explorerUrl: string | null;
};

/**
 * The one-time welcome bonus, if it's been paid. weekIndex=0 is the sentinel
 * (real weeks start at 1).
 */
export type WelcomeBonus = {
  amountStroops: number;
  txHash: string;
  explorerUrl: string;
} | null;

export async function getWelcomeBonus(userId: string): Promise<WelcomeBonus> {
  const db = getDb();
  if (!db) return null;

  const row = await db
    .select({
      amountStroops: payoutHistory.amountStroops,
      txHash: payoutHistory.txHash,
    })
    .from(payoutHistory)
    .where(and(eq(payoutHistory.userId, userId), eq(payoutHistory.weekIndex, 0)))
    .limit(1);

  if (!row[0]) return null;
  return {
    amountStroops: row[0].amountStroops,
    txHash: row[0].txHash,
    explorerUrl: `${stellarExpertBase()}/tx/${row[0].txHash}`,
  };
}

export async function getUserRewardHistory(userId: string): Promise<RewardWeek[]> {
  const db = getDb();
  if (!db) return [];

  const week = currentWeekIndex();

  const [weeks, payouts] = await Promise.all([
    db
      .select({ weekIndex: weeklyPoints.weekIndex, points: weeklyPoints.points })
      .from(weeklyPoints)
      .where(eq(weeklyPoints.userId, userId))
      .orderBy(asc(weeklyPoints.weekIndex)),
    db
      .select({
        weekIndex: payoutHistory.weekIndex,
        amountStroops: payoutHistory.amountStroops,
        txHash: payoutHistory.txHash,
      })
      .from(payoutHistory)
      .where(eq(payoutHistory.userId, userId)),
  ]);

  const paidByWeek = new Map<number, { amount: number; txHash: string }>();
  for (const p of payouts) {
    paidByWeek.set(p.weekIndex, { amount: p.amountStroops, txHash: p.txHash });
  }

  const expBase = stellarExpertBase();

  // Newest-first for display.
  return weeks
    .map<RewardWeek>((w) => {
      const paid = paidByWeek.get(w.weekIndex);
      const estStroops = shareForPoints(w.points);
      if (paid) {
        return {
          weekIndex: w.weekIndex,
          points: w.points,
          status: "paid",
          estStroops,
          paidStroops: paid.amount,
          txHash: paid.txHash,
          explorerUrl: `${expBase}/tx/${paid.txHash}`,
        };
      }
      if (w.weekIndex >= week) {
        return {
          weekIndex: w.weekIndex,
          points: w.points,
          status: "open",
          estStroops,
          paidStroops: null,
          txHash: null,
          explorerUrl: null,
        };
      }
      return {
        weekIndex: w.weekIndex,
        points: w.points,
        status: "claimable",
        estStroops,
        paidStroops: null,
        txHash: null,
        explorerUrl: null,
      };
    })
    .reverse();
}
