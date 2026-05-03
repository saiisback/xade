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
/* Scoring                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * One row per game session. `clientNonce` is unique → submitScore is replay-safe.
 * `weekIndex` denormalizes the Sunday-week bucket so leaderboard queries don't
 * need to recompute it. `onchainTxHash` is set when the demo phase emits a
 * mainnet receipt (1-stroop sponsor→user payment with score in memo).
 */
export const run = pgTable(
  "run",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    gameSlug: varchar("game_slug", { length: 32 }).notNull(),
    score: integer("score").notNull(),
    points: integer("points").notNull(),
    durationMs: integer("duration_ms").notNull(),
    clientNonce: varchar("client_nonce", { length: 64 }).notNull(),
    weekIndex: integer("week_index").notNull(),
    onchainTxHash: varchar("onchain_tx_hash", { length: 64 }),
    onchainNetwork: varchar("onchain_network", { length: 16 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("run_nonce_idx").on(t.clientNonce),
    index("run_user_game_idx").on(t.userId, t.gameSlug),
    index("run_user_week_idx").on(t.userId, t.weekIndex),
    index("run_week_game_score_idx").on(t.weekIndex, t.gameSlug, t.score),
    index("run_game_score_idx").on(t.gameSlug, t.score),
    check("run_score_nonneg", sql`${t.score} >= 0`),
    check("run_points_nonneg", sql`${t.points} >= 0`),
    check("run_duration_pos", sql`${t.durationMs} > 0`),
  ],
);

/**
 * Per-week aggregate. Updated transactionally inside submitScore so the
 * leaderboard query is a single index scan: `where week=N order by points desc`.
 */
export const weeklyPoints = pgTable(
  "weekly_points",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    weekIndex: integer("week_index").notNull(),
    points: integer("points").notNull().default(0),
    runs: integer("runs").notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.weekIndex] }),
    index("weekly_points_week_pts_idx").on(t.weekIndex, t.points),
  ],
);

/**
 * One row per (user, game). Holds the user's all-time best score for that
 * game and a pointer to the originating run.
 */
export const gamePersonalBest = pgTable(
  "game_personal_best",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    gameSlug: varchar("game_slug", { length: 32 }).notNull(),
    bestScore: integer("best_score").notNull(),
    bestRunId: uuid("best_run_id").notNull(),
    achievedAt: timestamp("achieved_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.gameSlug] }),
    index("pb_game_score_idx").on(t.gameSlug, t.bestScore),
  ],
);

/**
 * Records every mainnet/testnet XLM payout. Idempotent per (week, user) so
 * the manual payout script can be re-run without double-paying.
 */
export const payoutHistory = pgTable(
  "payout_history",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    weekIndex: integer("week_index").notNull(),
    amountStroops: integer("amount_stroops").notNull(),
    txHash: varchar("tx_hash", { length: 64 }).notNull(),
    network: varchar("network", { length: 16 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("payout_week_user_idx").on(t.weekIndex, t.userId),
    index("payout_user_idx").on(t.userId),
    check("payout_amount_pos", sql`${t.amountStroops} > 0`),
  ],
);

export const runRelations = relations(run, ({ one }) => ({
  user: one(user, { fields: [run.userId], references: [user.id] }),
}));

export const weeklyPointsRelations = relations(weeklyPoints, ({ one }) => ({
  user: one(user, { fields: [weeklyPoints.userId], references: [user.id] }),
}));

export const gamePersonalBestRelations = relations(gamePersonalBest, ({ one }) => ({
  user: one(user, { fields: [gamePersonalBest.userId], references: [user.id] }),
  bestRun: one(run, { fields: [gamePersonalBest.bestRunId], references: [run.id] }),
}));

/* -------------------------------------------------------------------------- */
/* Inferred types                                                             */
/* -------------------------------------------------------------------------- */

export type User = typeof user.$inferSelect;
export type NewUser = typeof user.$inferInsert;
export type Profile = typeof profile.$inferSelect;
export type NewProfile = typeof profile.$inferInsert;
export type Follow = typeof follow.$inferSelect;
export type Run = typeof run.$inferSelect;
export type NewRun = typeof run.$inferInsert;
export type WeeklyPoints = typeof weeklyPoints.$inferSelect;
export type GamePersonalBest = typeof gamePersonalBest.$inferSelect;
export type PayoutHistory = typeof payoutHistory.$inferSelect;
