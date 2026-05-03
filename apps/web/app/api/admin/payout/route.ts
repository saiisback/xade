import { and, desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { payoutHistory, profile, user, weeklyPoints } from "@xade/db/schema";
import { env, isDbConfigured, isOnchainConfigured } from "@/env";
import { getDb } from "@/lib/db";
import { payoutToUser } from "@/lib/stellar/onchain";
import { currentWeekIndex } from "@/lib/week";

/**
 * Manual weekly payout endpoint. Demo-tier — pre-mainnet, replace with a
 * real auth path (Vercel cron + service-role token, or remove and run from
 * an offline script).
 *
 *   GET  /api/admin/payout?weekIndex=N&topN=10&totalStroops=10000000
 *        → dry-run plan (who gets how much). No payment.
 *   POST /api/admin/payout
 *        body: { weekIndex, topN, totalStroops }
 *        → executes payments, idempotent per (week, user).
 *
 * Auth: header `x-admin-token: ${ADMIN_TOKEN}`. If `ADMIN_TOKEN` is unset
 * the route returns 503 — there's no fallback to "anyone can pay everyone."
 */

const querySchema = z.object({
  weekIndex: z.coerce.number().int().positive().optional(),
  topN: z.coerce.number().int().min(1).max(1000).default(10),
  totalStroops: z.coerce.number().int().positive(),
});

const bodySchema = z.object({
  weekIndex: z.number().int().positive().optional(),
  topN: z.number().int().min(1).max(1000).default(10),
  totalStroops: z.number().int().positive(),
});

type Plan = {
  weekIndex: number;
  totalStroops: number;
  totalPoints: number;
  recipients: Array<{
    userId: string;
    handle: string;
    walletPublic: string | null;
    points: number;
    shareStroops: number;
    alreadyPaid: boolean;
    skipReason: string | null;
  }>;
};

function unauthorized() {
  return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
}

function checkAuth(req: Request): true | NextResponse {
  if (!env.ADMIN_TOKEN) {
    return NextResponse.json(
      { ok: false, error: "admin_disabled" },
      { status: 503 },
    );
  }
  const provided = req.headers.get("x-admin-token");
  if (!provided || provided !== env.ADMIN_TOKEN) return unauthorized();
  return true;
}

async function buildPlan(input: {
  weekIndex: number;
  topN: number;
  totalStroops: number;
}): Promise<Plan> {
  const db = getDb()!;

  const rows = await db
    .select({
      userId: weeklyPoints.userId,
      points: weeklyPoints.points,
      handle: profile.handle,
      walletPublic: user.walletPublic,
    })
    .from(weeklyPoints)
    .innerJoin(profile, eq(profile.userId, weeklyPoints.userId))
    .innerJoin(user, eq(user.id, weeklyPoints.userId))
    .where(eq(weeklyPoints.weekIndex, input.weekIndex))
    .orderBy(desc(weeklyPoints.points))
    .limit(input.topN);

  const totalPoints = rows.reduce((sum, r) => sum + r.points, 0);

  const paidRows = await db
    .select({ userId: payoutHistory.userId })
    .from(payoutHistory)
    .where(eq(payoutHistory.weekIndex, input.weekIndex));
  const paidSet = new Set(paidRows.map((r) => r.userId));

  const recipients = rows.map((r) => {
    const shareStroops =
      totalPoints > 0
        ? Math.floor((r.points / totalPoints) * input.totalStroops)
        : 0;

    let skipReason: string | null = null;
    if (!r.walletPublic) skipReason = "no_wallet";
    else if (shareStroops <= 0) skipReason = "zero_share";

    return {
      userId: r.userId,
      handle: r.handle,
      walletPublic: r.walletPublic,
      points: r.points,
      shareStroops,
      alreadyPaid: paidSet.has(r.userId),
      skipReason,
    };
  });

  return {
    weekIndex: input.weekIndex,
    totalStroops: input.totalStroops,
    totalPoints,
    recipients,
  };
}

export async function GET(req: Request) {
  const auth = checkAuth(req);
  if (auth !== true) return auth;
  if (!isDbConfigured())
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 503 });

  const url = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(url.searchParams));
  if (!parsed.success)
    return NextResponse.json(
      { ok: false, error: "invalid_query", issues: parsed.error.issues },
      { status: 400 },
    );

  const weekIndex = parsed.data.weekIndex ?? currentWeekIndex() - 1;
  const plan = await buildPlan({
    weekIndex,
    topN: parsed.data.topN,
    totalStroops: parsed.data.totalStroops,
  });

  return NextResponse.json({
    ok: true,
    dryRun: true,
    onchainConfigured: isOnchainConfigured(),
    network: env.STELLAR_NETWORK,
    plan,
  });
}

export async function POST(req: Request) {
  const auth = checkAuth(req);
  if (auth !== true) return auth;
  if (!isDbConfigured())
    return NextResponse.json({ ok: false, error: "db_not_configured" }, { status: 503 });
  if (!isOnchainConfigured())
    return NextResponse.json({ ok: false, error: "onchain_not_configured" }, { status: 503 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success)
    return NextResponse.json(
      { ok: false, error: "invalid_body", issues: parsed.error.issues },
      { status: 400 },
    );

  const weekIndex = parsed.data.weekIndex ?? currentWeekIndex() - 1;
  const plan = await buildPlan({
    weekIndex,
    topN: parsed.data.topN,
    totalStroops: parsed.data.totalStroops,
  });
  const db = getDb()!;

  const results: Array<{
    handle: string;
    userId: string;
    status: "paid" | "skipped" | "failed";
    reason?: string;
    txHash?: string;
    amountStroops?: number;
  }> = [];

  for (const r of plan.recipients) {
    if (r.alreadyPaid) {
      results.push({ handle: r.handle, userId: r.userId, status: "skipped", reason: "already_paid" });
      continue;
    }
    if (r.skipReason) {
      results.push({ handle: r.handle, userId: r.userId, status: "skipped", reason: r.skipReason });
      continue;
    }
    if (!r.walletPublic) {
      results.push({ handle: r.handle, userId: r.userId, status: "skipped", reason: "no_wallet" });
      continue;
    }

    const submission = await payoutToUser({
      destinationPublic: r.walletPublic,
      amountStroops: r.shareStroops,
      memo: `xade:w${weekIndex}:${r.handle}`,
    });

    if (!submission.ok) {
      results.push({
        handle: r.handle,
        userId: r.userId,
        status: "failed",
        reason: submission.reason,
      });
      continue;
    }

    // Record before responding so a crash mid-loop can't double-pay this user.
    try {
      await db.insert(payoutHistory).values({
        userId: r.userId,
        weekIndex,
        amountStroops: r.shareStroops,
        txHash: submission.txHash,
        network: submission.network,
      });
    } catch (err) {
      // unique constraint = double-submit race; the chain payment already
      // happened, so still report it as paid but flag so an operator notices.
      results.push({
        handle: r.handle,
        userId: r.userId,
        status: "paid",
        reason: `recorded_with_warning:${err instanceof Error ? err.message.slice(0, 60) : "unknown"}`,
        txHash: submission.txHash,
        amountStroops: r.shareStroops,
      });
      continue;
    }

    results.push({
      handle: r.handle,
      userId: r.userId,
      status: "paid",
      txHash: submission.txHash,
      amountStroops: r.shareStroops,
    });
  }

  return NextResponse.json({
    ok: true,
    weekIndex,
    network: env.STELLAR_NETWORK,
    totalStroopsRequested: parsed.data.totalStroops,
    paid: results.filter((r) => r.status === "paid").length,
    skipped: results.filter((r) => r.status === "skipped").length,
    failed: results.filter((r) => r.status === "failed").length,
    results,
  });
}
