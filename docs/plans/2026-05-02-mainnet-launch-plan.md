# Xade Demo-Tier Mainnet Launch Plan

**Date:** 2026-05-02
**Owner:** @saiisback
**Status:** Phase 0 wired in code (this doc updated as we go)

> **Demo, not a real launch.** This plan ships a public demo with **real Stellar
> mainnet transactions** but skips the audit, the on-chain treasury, the yield
> integration, and most of the regulatory hardening. Don't seed it with money
> users would be sad to lose. See §10 for what's deliberately out of scope.

---

## TL;DR

Two phases.

| Phase | Goal | Calendar | Real money? |
|-------|------|----------|-------------|
| **0 — Off-chain spine** ✅ wired | Score persistence, real leaderboard, real profile stats, follow button. Public testnet demo. | Done in code; needs DB push + deploy | No |
| **D — Demo-tier mainnet** | Real Privy prod + sponsor account on mainnet → every signup creates a real `G…` account, every game over emits a 1-stroop receipt, top players get a manual XLM payout. | 3–4 days after your prereqs | Yes (small, sponsor-funded) |

Audit, Soroban contracts, yield integration, multisig — **all explicitly cut**. They go into a future "Real Launch" plan.

---

## 1. What's wired in this branch

Concrete diff against `master` as of this commit.

### DB schema (`packages/db/src/schema.ts`)
- `run` — one row per finished game (score, points, duration, week, optional on-chain tx hash). `clientNonce` unique → idempotent submission.
- `weeklyPoints` — denormalized `(userId, weekIndex)` with running total. Index on `(weekIndex, points DESC)` for the leaderboard query.
- `gamePersonalBest` — `(userId, gameSlug)` with all-time best score.
- `payoutHistory` — every XLM payout written here, unique on `(weekIndex, userId)` so the manual payout route is replay-safe.
- Migration generated at `packages/db/migrations/0000_known_stryfe.sql`.

### Server actions
- `submitScore` (`apps/web/app/actions/scores.ts`)
  - Verifies Privy session.
  - Validates score + duration against per-game rules in `lib/scoring.ts` (max score, min duration, max points/run = 1000).
  - Derives current Sunday-week index (`lib/week.ts`).
  - Single transaction: insert `run`, upsert `weekly_points`, conditionally upsert `game_personal_best`, increment `profile.lifetime_points`.
  - Idempotent on `clientNonce`.
  - Fire-and-forget on-chain receipt (no-op when `STELLAR_SPONSOR_SECRET` is missing).

### On-chain helpers (`apps/web/lib/stellar/onchain.ts`)
- `sponsorAccountCreation(dest)` — `create_account` op funding a new user wallet with 1.5 XLM. Skips gracefully if already funded.
- `submitOnchainReceipt({ user, game, score, runId })` — 1-stroop sponsor→user payment, memo `xade:<game>:<score>`. Lights up the user's wallet on every run.
- `payoutToUser({ dest, amountStroops, memo })` — used by the admin payout route.
- All three submit directly via Horizon using `STELLAR_SPONSOR_SECRET`. No Launchtube required for the demo (the existing `lib/stellar/launchtube.ts` is now a shim that delegates).

### Game wiring
- `StackGame` and `SnakeGame` track `startedAtRef` and call `useScoreSubmission(slug).submit(score, durationMs)` in a `useEffect` watching `over`. On Play Again, `submission.reset()` clears state and a new `clientNonce` is generated.
- `GameOver` overlay shows submission state: spinner → `+N pts logged · new best` → optional "on-chain receipt" link to stellar.expert.

### Pages now reading from DB
- `/leaderboard` — `getGlobalWeeklyLeaderboard()` (default) or `getGameLeaderboard(slug)` when `?game=…`. Empty state with "Play now" CTA. The mock `ROWS` array is gone.
- `/games/[slug]` — `your best`, `players this week`, and the `Top all-time` 5-row board are real.
- `/@handle` — lifetime points, weekly streak, lifetime XLM payouts, per-game personal bests. Wallet card has a "view on stellar.expert" link.
- Follow button (`components/FollowButton.tsx`) — replaces the disabled `+ Follow` with optimistic toggle calling the existing `toggleFollow` action.
- `LeaderboardGameSwitch` — server-driven via `Link` + search param.

### Admin route (`/api/admin/payout`)
- `GET ?weekIndex=N&topN=K&totalStroops=…` → dry-run plan: who would get how many stroops, who's already paid.
- `POST` with same body → executes payments sequentially, idempotent per `(weekIndex, userId)`.
- Auth: `x-admin-token` header against `ADMIN_TOKEN` env. Returns 503 if `ADMIN_TOKEN` is unset (no fallback to "anyone can pay").

### Env (`apps/web/env.ts`, `.env.example`)
- New: `STELLAR_SPONSOR_SECRET`, `STELLAR_HORIZON_URL` (optional override), `ADMIN_TOKEN`.
- Helpers: `isOnchainConfigured()`, `horizonUrl()`, `stellarExpertBase()`.

### Still mock (deliberate; demo can ship without them)
- `/feed` and `/friends` — hard-coded arrays. Not on the demo path.
- `/rewards` — hard-coded weekly numbers. Phase D will swap the "claimable" tile for real `payoutHistory` data; the rest can stay illustrative for the demo.
- `/games/[slug]` `avgPlayTime` — still constant from `lib/games.ts`. Cheap to compute later.

---

## 2. Phase 0 — Going live on testnet

Three commands once the code is on `main`.

### 2.1 Push the schema to Postgres

```bash
cd packages/db
pnpm db:push --force
```

`db:push` diffs the live schema against `src/schema.ts` and applies the delta in one go. The new tables (`run`, `weekly_points`, `game_personal_best`, `payout_history`) are additive; existing data is untouched. **You will be prompted in interactive mode — review the diff before confirming.**

### 2.2 Set env vars

Minimum to boot:

```bash
DATABASE_URL=postgres://…neon…
NEXT_PUBLIC_PRIVY_APP_ID=cmoh…           # already in .env
PRIVY_APP_SECRET=privy_app_secret_…      # already in .env
STELLAR_NETWORK=testnet                  # default
```

Leave sponsor + admin blank for now — submission falls back to off-chain only.

### 2.3 Deploy

```bash
vercel --prod         # or push and let CI deploy
```

### 2.4 Smoke test
1. Open the deploy URL incognito.
2. Sign up with Privy. Should land on `/onboarding`.
3. Pick a handle. Should redirect to `/@yourhandle`.
4. Play Stack or Snake to game-over. `GameOver` overlay should show `+N pts logged`.
5. `/leaderboard` should show your row.
6. `/games/stack` should show your `your best` and `players this week = 1`.

If all five pass, Phase 0 is shipped.

---

## 3. Phase D — Demo-tier mainnet

**Goal:** every signup creates a real Stellar mainnet account, every game over emits a real on-chain receipt, top players get real (small) XLM payouts triggered by you. No contracts. No audit. No yield.

### 3.1 Owner prerequisites (you, not Claude)

These can't be coded around — you have to actually do them.

| Item | How | Cost / Time |
|------|-----|-------------|
| **Privy production app** | Create at [dashboard.privy.io](https://dashboard.privy.io). Add prod domain. Rotate `PRIVY_APP_SECRET`. | Free, 5 min |
| **Sponsor keypair** | `node -e "const sdk=require('@stellar/stellar-sdk');const k=sdk.Keypair.random();console.log('PUBLIC',k.publicKey());console.log('SECRET',k.secret())"` | Free, 30 sec |
| **Fund sponsor wallet** | Buy ~50 XLM on Coinbase/Kraken, send to the public key above. Confirm on stellar.expert. | ~$5–10, 10 min |
| **Domain + HTTPS** | Buy domain, point at Vercel. | $10/yr |
| **Admin token** | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | Free |

`STELLAR_SPONSOR_SECRET` is a hot wallet. Keep float low (<50 XLM); top up when alerts fire.

### 3.2 Production env

In Vercel project settings → Environment Variables (Production scope):

```bash
DATABASE_URL=postgres://…neon-prod…       # different DB from preview
NEXT_PUBLIC_PRIVY_APP_ID=…                # PROD Privy app id
PRIVY_APP_SECRET=…                        # PROD secret
STELLAR_NETWORK=public
STELLAR_SPONSOR_PUBLIC=G…                 # from 3.1
STELLAR_SPONSOR_SECRET=S…                 # from 3.1 — encrypted
ADMIN_TOKEN=…                             # 64-hex from 3.1
# leave LAUNCHTUBE_* blank for the demo
```

Run `pnpm db:push --force` against the prod DB (separate from preview).

### 3.3 What happens when a real user signs up

1. User logs in via Privy → embedded Stellar wallet provisioned client-side.
2. `WalletBinder` calls `ensureUser(walletPublic)` server action.
3. `ensureUser` writes the user row, then calls `sponsorAccountCreation(walletPublic)`.
4. **Real `create_account` tx submitted to Stellar mainnet.** User's wallet now exists on-chain with 1.5 XLM. Tx hash visible on stellar.expert.
5. User claims handle, plays a game.
6. On game over, `submitScore` runs the DB transaction, then fires `submitOnchainReceipt`.
7. **Real 1-stroop sponsor→user payment** with memo `xade:stack:42`.
8. User sees "on-chain receipt" link in `GameOver`, clicks → stellar.expert shows the tx.

The user did nothing crypto-y. They just played a game. That's the whole demo.

### 3.4 Manual weekly payout (the "wow" moment)

Run this on Sunday after the week closes.

**Dry-run first** to see who'd get what:

```bash
curl "https://your-domain/api/admin/payout?weekIndex=17&topN=10&totalStroops=10000000" \
  -H "x-admin-token: $ADMIN_TOKEN" | jq
```

`totalStroops=10000000` = 1 XLM split across the top 10. Adjust to taste.

The response shows each recipient's `shareStroops` and any `skipReason` (no wallet, zero share, already paid).

**Execute:**

```bash
curl -X POST "https://your-domain/api/admin/payout" \
  -H "x-admin-token: $ADMIN_TOKEN" \
  -H "content-type: application/json" \
  -d '{"weekIndex":17,"topN":10,"totalStroops":10000000}' | jq
```

Each successful payment writes a row to `payout_history` (unique on `(week, user)` so re-running the same command is a no-op for users already paid). Failures are reported per-row; you can rerun and only the failures retry.

After: `/@handle` shows `lifetime XLM` updated, the user can verify on stellar.expert.

### 3.5 Sanity checks before pointing real users at it
- Sponsor balance > 30 XLM.
- `STELLAR_NETWORK=public` everywhere (env, screenshots).
- `ADMIN_TOKEN` set; `GET /api/admin/payout` without it returns 401.
- Test the flow end-to-end with a throwaway Privy account first. The first real account creation costs you 1.5 XLM — make sure it actually appears on stellar.expert before sharing the link.

### 3.6 Visible "demo" disclaimer
Add a banner to the home and rewards pages: *"Demo-tier launch. Payouts are sponsor-funded, not yield-funded. Don't deposit assets."* (Not yet wired — quick edit when you're ready.)

---

## 4. Risks & mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Sponsor wallet drained by viral signup | Medium | New signups break (no account creation) | Set up a balance alert. Cap signups via a beta code if you go viral. |
| Score submission abuse (fake high scores) | High | Leaderboard cheating | v1 caps points/run at 1000 + min duration. v2 = server-side replay validation. |
| Sponsor secret leaked | Low / catastrophic | Wallet drained | Store only in Vercel encrypted env. Rotate immediately if exposed. |
| Privy outage | Low | No new signups | Status page; communicate. Existing users keep playing. |
| Neon outage | Low | Whole app down | PITR enabled by default. Communicate. |
| Bad memo / encoding issue on mainnet payment | Medium | First user payout fails | Dry-run twice. Test with one recipient first (`topN=1`). |

---

## 5. What this plan does NOT include (deliberately cut)

- **Soroban contracts** (Treasury, PointsLedger, RedemptionDistributor, Tournament, BoostLocker, DevRegistry). All cut from v1.
- **Audit.** No third-party security review. **Therefore: no real treasury, no user deposits, no yield.**
- **Yield source** (Blend, AMM LP, etc).
- **Multisig** on the sponsor wallet.
- **KYC / 1099 reporting flow.**
- **Geo-blocking** restricted US states.
- **ToS / Privacy / "skill-based" disclosure.** *Strongly recommended* before sharing widely; demo-only is borderline-defensible without it but only just.
- **Sentry, Upstash rate limits, status page.** Add when traffic grows.
- **Tournament contract** (paid entry — would change the regulatory posture; cut entirely).
- **DMs, comments, posts.** PRD social layer beyond profiles + scores.
- **Third-party game SDK** + DevRegistry.

These are all deferred to a future "Real Launch" plan after the demo proves there's an audience worth funding.

---

## 6. Definition of "Demo Launched"

1. ✅ App on a real domain, HTTPS.
2. ✅ Privy production app connected.
3. ✅ Sponsor wallet funded on mainnet (≥30 XLM).
4. ✅ A throwaway test signup produces a real mainnet `create_account` tx visible on stellar.expert.
5. ✅ One game-over produces a real 1-stroop receipt visible on stellar.expert.
6. ✅ One manual payout cycle paid at least one real user real XLM, and `payout_history` recorded it.
7. ✅ Demo banner is visible on the landing page.

If all 7 are true, you can post the link.

---

## 7. Sequenced task list

### Done in this commit (Claude)
- [x] Schema additions + migration generated
- [x] `submitScore` action + scoring + week math
- [x] `useScoreSubmission` hook + game wiring
- [x] `GameOver` shows submission state + explorer link
- [x] Real `/leaderboard` (global + per-game)
- [x] Real `/@handle` stats (points, streak, lifetime XLM, bests)
- [x] Real `/games/[slug]` stats + top-5 board
- [x] `FollowButton` wired
- [x] `lib/stellar/onchain.ts` — account create, receipt, payout
- [x] `/api/admin/payout` route (GET dry-run + POST execute)
- [x] env additions + `.env.example` updated
- [x] Build green

### You — Phase 0 deploy
- [ ] `pnpm --filter @xade/db db:push --force` against your testnet Neon DB
- [ ] Deploy to Vercel
- [ ] Smoke test (§2.4)
- [ ] Share preview link

### You — Phase D mainnet prep
- [ ] Privy prod app + secret
- [ ] Generate sponsor keypair, fund with 30–50 XLM mainnet
- [ ] Generate `ADMIN_TOKEN`
- [ ] Buy / point production domain
- [ ] Add all env vars in Vercel (Production scope)
- [ ] `db:push --force` against prod DB
- [ ] Throwaway-account smoke test on prod (verify stellar.expert)
- [ ] Add demo banner copy to home + rewards
- [ ] Public link

### You — first weekly payout cycle
- [ ] Wait until Sunday → next week starts
- [ ] `GET /api/admin/payout?weekIndex=N&topN=10&totalStroops=10000000` (dry-run)
- [ ] `POST` with same body
- [ ] Verify on stellar.expert + `/@handle` lifetime XLM updates
- [ ] Tweet the receipt

---

## 8. Env reference (final)

```bash
# Required at all phases
DATABASE_URL=
NEXT_PUBLIC_PRIVY_APP_ID=
PRIVY_APP_SECRET=
STELLAR_NETWORK=testnet           # or "public" for Demo Phase

# Required for on-chain features (Phase D)
STELLAR_SPONSOR_PUBLIC=
STELLAR_SPONSOR_SECRET=
ADMIN_TOKEN=

# Optional
STELLAR_HORIZON_URL=              # override; defaults from STELLAR_NETWORK
LAUNCHTUBE_ENDPOINT=              # not used by current code path
LAUNCHTUBE_AUTH_TOKEN=
```

---

## 9. Generating a sponsor keypair (one-liner)

```bash
node -e "const sdk=require('@stellar/stellar-sdk');const k=sdk.Keypair.random();console.log('PUBLIC ='+k.publicKey());console.log('SECRET ='+k.secret())"
```

Mainnet funding flow:
1. Buy ≥30 XLM on a CEX.
2. Withdraw to the `PUBLIC` from above.
3. Wait for first ledger inclusion (~5–10 sec).
4. Verify at `https://stellar.expert/explorer/public/account/G...`.

---

## 10. After the demo: path to a real launch

When the demo proves there's interest, the next plan looks like:

1. Engage Soroban auditor (4-week queue + 2-week audit).
2. Write `Treasury`, `PointsLedger`, `RedemptionDistributor`. Skip the others until a real product reason appears.
3. Pick yield source (Blend recommended). Test on testnet for 2 weeks.
4. Fund treasury with capital you can lose.
5. Publish ToS + Privacy + "skill-based" disclosure.
6. Geo-block restricted regions.
7. Multisig the sponsor and treasury keys.
8. Sentry + Upstash rate limits + status page.
9. Bug bounty.

That's the full launch — call it ~6 weeks calendar from "demo got traction."

---

*End of plan. Phase 0 code is in this commit. Run §2.1–§2.4 to ship the testnet demo.*
