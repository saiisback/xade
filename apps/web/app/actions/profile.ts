"use server";

import { and, eq, sql } from "drizzle-orm";
import { follow, handleReservation, profile, user } from "@xade/db/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { getPrivySession } from "@/lib/auth/session";
import { sponsorAccountCreation } from "@/lib/stellar/launchtube";

const handleShape = /^[a-zA-Z0-9_]{3,24}$/;

const claimSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Handle must be at least 3 characters")
    .max(24, "Handle must be at most 24 characters")
    .regex(handleShape, "Letters, numbers, and _ only"),
  displayName: z.string().trim().min(1).max(48).optional().nullable(),
  bio: z.string().trim().max(140).optional().nullable(),
  mascotId: z.enum(["shard", "orb", "brick", "spark", "wedge", "halo"]),
  pastelTone: z.enum(["mint", "lilac", "sky", "peach", "butter", "blush"]),
});

export type ClaimHandleInput = z.infer<typeof claimSchema>;

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: string };

/**
 * Idempotent — called on every authed page render. Ensures a User row exists
 * for the Privy session, records the embedded Stellar wallet address, and
 * (if not yet funded) requests a sponsor-funded account-create via Launchtube.
 */
export async function ensureUser(walletPublic?: string): Promise<ActionResult<{ userId: string }>> {
  const session = await getPrivySession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  const privyId = session.userId;
  const existing = await db.query.user.findFirst({
    where: eq(user.privyId, privyId),
  });

  if (existing) {
    if (walletPublic && existing.walletPublic !== walletPublic) {
      await db.update(user).set({ walletPublic, updatedAt: new Date() }).where(eq(user.id, existing.id));
    }
    return { ok: true, data: { userId: existing.id } };
  }

  const inserted = await db
    .insert(user)
    .values({ privyId, walletPublic: walletPublic ?? null })
    .returning({ id: user.id });

  const row = inserted[0];
  if (!row) return { ok: false, error: "insert_failed" };

  if (walletPublic) {
    await sponsorAccountCreation(walletPublic).catch(() => {});
  }

  return { ok: true, data: { userId: row.id } };
}

export async function checkHandleAvailable(raw: string): Promise<ActionResult<{ available: boolean }>> {
  const parsed = claimSchema.shape.handle.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid handle" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  const handleLower = parsed.data.toLowerCase();

  const reserved = await db.query.handleReservation.findFirst({
    where: eq(handleReservation.handleLower, handleLower),
  });
  if (reserved) return { ok: true, data: { available: false } };

  const taken = await db
    .select({ id: profile.userId })
    .from(profile)
    .where(sql`lower(${profile.handle}) = ${handleLower}`)
    .limit(1);

  return { ok: true, data: { available: taken.length === 0 } };
}

export async function claimHandle(input: ClaimHandleInput): Promise<ActionResult<{ handle: string }>> {
  const parsed = claimSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "invalid input" };

  const session = await getPrivySession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  const currentUser = await db.query.user.findFirst({ where: eq(user.privyId, session.userId) });
  if (!currentUser) return { ok: false, error: "user_not_found" };

  const handleLower = parsed.data.handle.toLowerCase();

  const reserved = await db.query.handleReservation.findFirst({
    where: eq(handleReservation.handleLower, handleLower),
  });
  if (reserved) return { ok: false, error: "handle_reserved" };

  const taken = await db
    .select({ id: profile.userId })
    .from(profile)
    .where(and(sql`lower(${profile.handle}) = ${handleLower}`, sql`${profile.userId} <> ${currentUser.id}`))
    .limit(1);
  if (taken.length) return { ok: false, error: "handle_taken" };

  await db
    .insert(profile)
    .values({
      userId: currentUser.id,
      handle: parsed.data.handle,
      displayName: parsed.data.displayName ?? null,
      bio: parsed.data.bio ?? null,
      mascotId: parsed.data.mascotId,
      pastelTone: parsed.data.pastelTone,
    })
    .onConflictDoUpdate({
      target: profile.userId,
      set: {
        handle: parsed.data.handle,
        displayName: parsed.data.displayName ?? null,
        bio: parsed.data.bio ?? null,
        mascotId: parsed.data.mascotId,
        pastelTone: parsed.data.pastelTone,
        updatedAt: new Date(),
      },
    });

  await db
    .update(user)
    .set({ onboardedAt: new Date(), updatedAt: new Date() })
    .where(eq(user.id, currentUser.id));

  revalidatePath("/me");
  revalidatePath(`/@${parsed.data.handle}`);
  return { ok: true, data: { handle: parsed.data.handle } };
}

export async function toggleFollow(targetUserId: string): Promise<ActionResult<{ following: boolean }>> {
  const session = await getPrivySession();
  if (!session) return { ok: false, error: "unauthenticated" };

  const db = getDb();
  if (!db) return { ok: false, error: "db_not_configured" };

  const me = await db.query.user.findFirst({ where: eq(user.privyId, session.userId) });
  if (!me) return { ok: false, error: "user_not_found" };
  if (me.id === targetUserId) return { ok: false, error: "cannot_follow_self" };

  const existing = await db
    .select()
    .from(follow)
    .where(and(eq(follow.followerId, me.id), eq(follow.followeeId, targetUserId)))
    .limit(1);

  if (existing.length) {
    await db
      .delete(follow)
      .where(and(eq(follow.followerId, me.id), eq(follow.followeeId, targetUserId)));
    return { ok: true, data: { following: false } };
  }

  await db.insert(follow).values({ followerId: me.id, followeeId: targetUserId });
  return { ok: true, data: { following: true } };
}
