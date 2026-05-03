CREATE TABLE "follow" (
	"follower_id" uuid NOT NULL,
	"followee_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "follow_follower_id_followee_id_pk" PRIMARY KEY("follower_id","followee_id"),
	CONSTRAINT "follow_not_self" CHECK ("follow"."follower_id" <> "follow"."followee_id")
);
--> statement-breakpoint
CREATE TABLE "game_personal_best" (
	"user_id" uuid NOT NULL,
	"game_slug" varchar(32) NOT NULL,
	"best_score" integer NOT NULL,
	"best_run_id" uuid NOT NULL,
	"achieved_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "game_personal_best_user_id_game_slug_pk" PRIMARY KEY("user_id","game_slug")
);
--> statement-breakpoint
CREATE TABLE "handle_reservation" (
	"handle_lower" varchar(24) PRIMARY KEY NOT NULL,
	"reason" varchar(64) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payout_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"week_index" integer NOT NULL,
	"amount_stroops" integer NOT NULL,
	"tx_hash" varchar(64) NOT NULL,
	"network" varchar(16) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payout_amount_pos" CHECK ("payout_history"."amount_stroops" > 0)
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"handle" varchar(24) NOT NULL,
	"display_name" varchar(48),
	"bio" varchar(140),
	"mascot_id" varchar(32) DEFAULT 'shard' NOT NULL,
	"pastel_tone" varchar(16) DEFAULT 'mint' NOT NULL,
	"is_boost_locked" boolean DEFAULT false NOT NULL,
	"lifetime_points" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "profile_handle_shape" CHECK ("profile"."handle" ~ '^[a-zA-Z0-9_]{3,24}$')
);
--> statement-breakpoint
CREATE TABLE "run" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"game_slug" varchar(32) NOT NULL,
	"score" integer NOT NULL,
	"points" integer NOT NULL,
	"duration_ms" integer NOT NULL,
	"client_nonce" varchar(64) NOT NULL,
	"week_index" integer NOT NULL,
	"onchain_tx_hash" varchar(64),
	"onchain_network" varchar(16),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "run_score_nonneg" CHECK ("run"."score" >= 0),
	CONSTRAINT "run_points_nonneg" CHECK ("run"."points" >= 0),
	CONSTRAINT "run_duration_pos" CHECK ("run"."duration_ms" > 0)
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"privy_id" varchar(64) NOT NULL,
	"wallet_public" varchar(56),
	"email_hash" varchar(64),
	"onboarded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weekly_points" (
	"user_id" uuid NOT NULL,
	"week_index" integer NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"runs" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "weekly_points_user_id_week_index_pk" PRIMARY KEY("user_id","week_index")
);
--> statement-breakpoint
ALTER TABLE "follow" ADD CONSTRAINT "follow_follower_id_user_id_fk" FOREIGN KEY ("follower_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "follow" ADD CONSTRAINT "follow_followee_id_user_id_fk" FOREIGN KEY ("followee_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "game_personal_best" ADD CONSTRAINT "game_personal_best_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payout_history" ADD CONSTRAINT "payout_history_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profile" ADD CONSTRAINT "profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "run" ADD CONSTRAINT "run_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_points" ADD CONSTRAINT "weekly_points_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "follow_followee_idx" ON "follow" USING btree ("followee_id");--> statement-breakpoint
CREATE INDEX "pb_game_score_idx" ON "game_personal_best" USING btree ("game_slug","best_score");--> statement-breakpoint
CREATE UNIQUE INDEX "payout_week_user_idx" ON "payout_history" USING btree ("week_index","user_id");--> statement-breakpoint
CREATE INDEX "payout_user_idx" ON "payout_history" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "profile_handle_lower_idx" ON "profile" USING btree (lower("handle"));--> statement-breakpoint
CREATE UNIQUE INDEX "run_nonce_idx" ON "run" USING btree ("client_nonce");--> statement-breakpoint
CREATE INDEX "run_user_game_idx" ON "run" USING btree ("user_id","game_slug");--> statement-breakpoint
CREATE INDEX "run_user_week_idx" ON "run" USING btree ("user_id","week_index");--> statement-breakpoint
CREATE INDEX "run_week_game_score_idx" ON "run" USING btree ("week_index","game_slug","score");--> statement-breakpoint
CREATE INDEX "run_game_score_idx" ON "run" USING btree ("game_slug","score");--> statement-breakpoint
CREATE UNIQUE INDEX "user_privy_id_idx" ON "user" USING btree ("privy_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_wallet_idx" ON "user" USING btree ("wallet_public");--> statement-breakpoint
CREATE INDEX "user_email_hash_idx" ON "user" USING btree ("email_hash");--> statement-breakpoint
CREATE INDEX "weekly_points_week_pts_idx" ON "weekly_points" USING btree ("week_index","points");