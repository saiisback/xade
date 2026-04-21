import "server-only";
import { eq } from "drizzle-orm";
import { profile, user } from "@xade/db/schema";
import { getDb } from "@/lib/db";
import { getPrivySession } from "@/lib/auth/session";

export type CurrentUser = {
  id: string;
  privyId: string;
  walletPublic: string | null;
  handle: string | null;
  displayName: string | null;
  mascotId: string;
  pastelTone: string;
  bio: string | null;
  isOnboarded: boolean;
};

/**
 * Returns the fully-hydrated current user (user + profile) or null if the
 * viewer isn't signed in / the DB isn't configured yet.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getPrivySession();
  if (!session) return null;
  const db = getDb();
  if (!db) return null;

  const row = await db
    .select({
      id: user.id,
      privyId: user.privyId,
      walletPublic: user.walletPublic,
      onboardedAt: user.onboardedAt,
      handle: profile.handle,
      displayName: profile.displayName,
      bio: profile.bio,
      mascotId: profile.mascotId,
      pastelTone: profile.pastelTone,
    })
    .from(user)
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(eq(user.privyId, session.userId))
    .limit(1);

  const u = row[0];
  if (!u) return null;

  return {
    id: u.id,
    privyId: u.privyId,
    walletPublic: u.walletPublic,
    handle: u.handle,
    displayName: u.displayName,
    mascotId: u.mascotId ?? "shard",
    pastelTone: u.pastelTone ?? "mint",
    bio: u.bio,
    isOnboarded: Boolean(u.onboardedAt && u.handle),
  };
}
