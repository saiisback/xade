import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Core user — shell identity returned from Privy.
 * `privyId` is the foreign identifier; `walletPublic` is the Stellar G... address.
 * `handle` lives in `profile` once claimed (nullable during onboarding).
 */
export const user = pgTable(
  "user",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    privyId: varchar("privy_id", { length: 64 }).notNull(),
    walletPublic: varchar("wallet_public", { length: 56 }),
    emailHash: varchar("email_hash", { length: 64 }),
    onboardedAt: timestamp("onboarded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("user_privy_id_idx").on(t.privyId),
    uniqueIndex("user_wallet_idx").on(t.walletPublic),
    index("user_email_hash_idx").on(t.emailHash),
  ],
);

/**
 * Profile — public-facing surface.
 * Handle is case-insensitive unique; stored lowercase at the DB layer.
 * `mascotId` references one of the static mascot slugs in `packages/ui` (or a future `mascot` table).
 */
export const profile = pgTable(
  "profile",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    handle: varchar("handle", { length: 24 }).notNull(),
    displayName: varchar("display_name", { length: 48 }),
    bio: varchar("bio", { length: 140 }),
    mascotId: varchar("mascot_id", { length: 32 }).notNull().default("shard"),
    pastelTone: varchar("pastel_tone", { length: 16 }).notNull().default("mint"),
    isBoostLocked: boolean("is_boost_locked").notNull().default(false),
    lifetimePoints: integer("lifetime_points").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("profile_handle_lower_idx").on(sql`lower(${t.handle})`),
    check(
      "profile_handle_shape",
      sql`${t.handle} ~ '^[a-zA-Z0-9_]{3,24}$'`,
    ),
  ],
);

/**
 * Reserved handles table — takes precedence over profile uniqueness.
 * Seed with admin/system/root/etc so squatters can't grab them.
 */
export const handleReservation = pgTable("handle_reservation", {
  handleLower: varchar("handle_lower", { length: 24 }).primaryKey(),
  reason: varchar("reason", { length: 64 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Asymmetric follow edge. (follower, followee) is the PK.
 */
export const follow = pgTable(
  "follow",
  {
    followerId: uuid("follower_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    followeeId: uuid("followee_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.followerId, t.followeeId] }),
    index("follow_followee_idx").on(t.followeeId),
    check("follow_not_self", sql`${t.followerId} <> ${t.followeeId}`),
  ],
);

/* -------------------------------------------------------------------------- */
/* Relations                                                                  */
/* -------------------------------------------------------------------------- */

export const userRelations = relations(user, ({ one, many }) => ({
  profile: one(profile, { fields: [user.id], references: [profile.userId] }),
  following: many(follow, { relationName: "following" }),
  followers: many(follow, { relationName: "followers" }),
}));

export const profileRelations = relations(profile, ({ one }) => ({
  user: one(user, { fields: [profile.userId], references: [user.id] }),
}));

export const followRelations = relations(follow, ({ one }) => ({
  follower: one(user, {
    fields: [follow.followerId],
    references: [user.id],
    relationName: "following",
  }),
  followee: one(user, {
    fields: [follow.followeeId],
    references: [user.id],
    relationName: "followers",
  }),
}));

/* -------------------------------------------------------------------------- */
/* Inferred types                                                             */
/* -------------------------------------------------------------------------- */

export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;
export type Profile = typeof profile.$inferSelect;
export type NewProfile = typeof profile.$inferInsert;
export type Follow = typeof follow.$inferSelect;
