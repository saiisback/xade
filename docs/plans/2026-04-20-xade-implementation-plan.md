# Xade — Implementation Plan

**Companion to:** `2026-04-20-xade-prd.md`
**Date:** 2026-04-20
**Goal:** MVP live in 12 weeks (private beta).

Sequenced so each phase produces a working slice, not a stalled scaffold. Earlier phases unblock later ones.

---

## Phase 0 — Foundation (Week 1)

Goal: empty but bootable app in production; every follow-on phase can assume CI, deploys, and design tokens exist.

- [ ] Initialize monorepo: **pnpm workspaces**
  - [ ] `apps/web` (Next.js 15, App Router, React 19, TypeScript strict)
  - [ ] `apps/play` (iframe host for games; separate subdomain `play.xade.app`)
  - [ ] `apps/api` (Hono server; can be collapsed into `apps/web` if we don't need a separate service yet)
  - [ ] `packages/sdk-game` (postMessage SDK — published to devs later)
  - [ ] `packages/ui` (shadcn/ui re-skinned primitives)
  - [ ] `packages/db` (Drizzle schema + migrations)
  - [ ] `packages/contracts` (Rust / Soroban workspace)
- [ ] Tailwind config with all design tokens from PRD §2 (`packages/ui/tailwind.config.ts`)
- [ ] Install fonts: Space Grotesk, Inter, JetBrains Mono (self-hosted via `next/font`)
- [ ] Re-skin shadcn/ui primitives — Button, Card, Input, Tabs, Avatar, DropdownMenu, Dialog, Sheet, Toast
- [ ] PWA plumbing: `manifest.json`, icons (all sizes), service worker via `next-pwa` or custom
- [ ] Add Lottie & Framer Motion; write a press-squish interaction wrapper used by all buttons
- [ ] **Deploy targets**
  - [ ] `xade.app` → Vercel (web)
  - [ ] `play.xade.app` → Vercel (iframe host — separate project for CSP isolation)
  - [ ] `api.xade.app` → Fly.io (Hono) if split
  - [ ] Staging: `staging.xade.app`
- [ ] **CI** (GitHub Actions): typecheck, lint (Biome), test (Vitest), build
- [ ] **Observability**: Sentry (web + api), OpenTelemetry → Grafana Cloud
- [ ] **Secrets**: Cloud KMS or Vercel env bindings; document rotation

**Definition of done:** a Hello-World Next.js page styled in Soft Brutalism loads at `staging.xade.app`, PWA installable on iPhone/Android, CI green on main.

---

## Phase 1 — Auth, Wallet, Profiles (Week 2)

Goal: a real user can sign up, get a wallet, and view their profile.

- [ ] Postgres (Neon) + Drizzle; initial schema:
  - [ ] `user`, `profile`, `follow`, `session` (user-auth session, not game session)
- [ ] Privy integration
  - [ ] Wire Privy Provider in `apps/web`
  - [ ] Enable Stellar chain in Privy dashboard
  - [ ] Sign-up flow: email OTP + Google + Apple
  - [ ] On first login: create `user` row, persist Privy ID, Stellar public key
- [ ] Launchtube sponsorship key provisioned; server-side signer for account funding
- [ ] On first Stellar tx (or account touch), auto-fund 1 XLM reserve via Launchtube
- [ ] tRPC / Hono routes: `me.get`, `me.updateProfile`, `user.byHandle`, `follow.toggle`
- [ ] Profile page UI: avatar, handle, bio, stats strip (zeros for now), tabs
- [ ] Avatar picker: gallery of 20 pre-made mascots (commission this illustration set *now*, it's a lead-time item)
- [ ] Handle claiming with uniqueness + reserved-list check
- [ ] Rate limits on signup + handle-change (Upstash Redis)

**Definition of done:** create account → see a profile page with your mascot and handle at `xade.app/@you`. Stellar public key visible only under a dev "Advanced" toggle.

---

## Phase 2 — First Game End-to-End (Weeks 3–4)

Goal: Stack (block tower) playable, score attested, visible on your profile. This exercises every critical path the platform depends on.

- [ ] **Game SDK (`packages/sdk-game`)**
  - [ ] Host ↔ guest postMessage protocol, versioned
  - [ ] APIs: `ready()`, `getSeed()`, `submitScore(n, replay?)`, `requestUserId()`, `requestPayment(xlm)` (stub), `exit()`
  - [ ] Manifest schema: name, version, category, expected duration, required APIs, perf budget
  - [ ] Publish to internal npm (GitHub Packages) for now
- [ ] **Iframe host (`apps/play`)**
  - [ ] Strict CSP: `sandbox allow-scripts`; no `allow-same-origin`
  - [ ] Xade top HUD outside iframe: score, pause, exit
  - [ ] Seed issuer service (signed seed = `sign(gameId, seed, userId, ts)`)
  - [ ] Score attestation service: validate session length, input count vs. expected, rate limits → co-sign with platform key
  - [ ] Persist `game_session` row (attested=true/false)
- [ ] **Stack game v1** (first-party)
  - [ ] Pure HTML5 Canvas + TS, no framework — small bundle
  - [ ] Deterministic physics keyed on seed (block widths, timing)
  - [ ] Replay recording: input timestamps; server can replay to re-derive score for T1 attestation
  - [ ] Wire to SDK
- [ ] Points awarding: `points = score × difficulty_multiplier`; write to `weekly_points`
- [ ] Profile "High Scores" tab reads from `game_session`
- [ ] Post-game screen: score, personal best delta, points earned, "Share to feed" (stub), "Play again"

**Definition of done:** sign up → play Stack → see score on your profile → replay on server produces same score → points ledger incremented. This proves the T1 attestation path works.

---

## Phase 3 — Feed, Challenges, Social (Weeks 5–6)

Goal: the social loop is live. Play → post → friend beats it → thread grows.

- [ ] DB: `post`, `reaction`, `comment`, `challenge`
- [ ] Feed service
  - [ ] Timeline materialization job (fan-out on write for ≤ 1000 followers; pull-fallback above)
  - [ ] Following tab: posts from followees + own
  - [ ] For You tab: ranked by freshness + engagement velocity
- [ ] Post composer (text cast, up to 320 chars, optional Tenor GIF attachment)
- [ ] Score post auto-generator (hook from Phase 2's post-game screen)
- [ ] **Challenge primitive**
  - [ ] Share score → creates `challenge` record with original seed
  - [ ] "Beat it" CTA opens the same game with `getSeed()` returning original seed
  - [ ] Response session links back to challenge → thread renders attempts chronologically
  - [ ] Public challenge URL + OG image renderer (for external shares)
- [ ] Reactions (6 fixed emoji), comments (200 chars, one level deep)
- [ ] Follow graph: suggested follows on signup (top-50 players + contact matches via phone hash)
- [ ] Notifications — in-app only this phase (push deferred to Phase 5)

**Definition of done:** user A posts a score → user B sees it in feed → B taps Beat-it → plays → response auto-posts → thread shows A vs B.

---

## Phase 4 — Economy & Weekly Payouts (Weeks 7–9)

Goal: the "stacking" promise works end-to-end, on-chain.

- [ ] **Soroban contracts** (`packages/contracts`)
  - [ ] `TreasuryVault` — holds XLM/USDC, exposes `deposit_lp`, `accrued_yield`, `withdraw_for_redemption`
  - [ ] `PointsLedger` — stores weekly Merkle roots; `submit_root(week_id, root)`, `verify_proof(...)`
  - [ ] `RedemptionDistributor` — given a user proof + week_id, pays out pro-rata XLM
  - [ ] `BoostLocker` — 30-day locks; flag read by off-chain points service
  - [ ] Unit tests (Rust), integration tests (TS harness against local Soroban)
- [ ] Two independent audits scheduled — book now, long lead time
- [ ] Multi-sig + timelock wrapper on Treasury upgrades
- [ ] **Off-chain services**
  - [ ] Weekly points aggregator → builds Merkle tree per `week_id`
  - [ ] Sunday 00:00 UTC cron: publish root, tally yield, call `RedemptionDistributor`
  - [ ] Per-user auto-claim on next app open (gas sponsored by Launchtube)
  - [ ] "You earned X XLM this week" toast + in-feed system cast
- [ ] Treasury funding (manual, ops-controlled at MVP): deposit seed XLM → deploy 50% into Aquarius/Soroswap XLM/USDC LP, 30% Blend USDC lending, 20% cold reserve
- [ ] Boost opt-in UI: disclosure → confirm lock amount + duration → deposit via Privy
- [ ] Wallet screen showing: XLM balance, pending weekly payout estimate, boost status
- [ ] Transparency feed item each Sunday: current treasury, yield this week, total points, redemption pool

**Definition of done:** a week passes → cron runs → users wake up Monday with XLM in their Privy wallet → transparency cast posted. At least two auditors have signed off on Treasury + Distributor.

---

## Phase 5 — Tournaments, Games 2–5, Notifications, Fiat (Weeks 10–11)

- [ ] **Tournaments**
  - [ ] `TournamentFactory` + per-tournament contracts
  - [ ] Lifecycle: open → join (entry escrowed) → play window → close → payout
  - [ ] UI: tournament card in feed, join sheet, live leaderboard during window, results cast
  - [ ] Platform fee (15%) routes to TreasuryVault
- [ ] **Games 2–5** (all T1 attested — same SDK, same replay pipeline)
  - [ ] Snake
  - [ ] Bubble Pop
  - [ ] Mini Crossword (confirm IP licensing for puzzle generation library)
  - [ ] 2048-variant
- [ ] **Push notifications** (Web Push via VAPID)
  - [ ] Permission prompt after a user's first challenge received (context-driven ask, not on signup)
  - [ ] Triggers: challenges, tournament prize won, friend beat your score, weekly yield credited
- [ ] **Fiat on-ramp** — SEP-24 integration with anchor partner (MoneyGram or Circle USDC — pick in open-question resolution)
- [ ] **Moderation pipeline**
  - [ ] Report button on every post/comment
  - [ ] Admin queue at `/admin/moderation`, 2-person review, 24h SLA
  - [ ] Auto filters: text profanity, image hashes, URL blocklist, per-user rate limits
  - [ ] Suspension / soft-ban tooling

**Definition of done:** 5 games live, first paid tournament runs end-to-end with prize payout, push notifications delivering on iOS + Android PWAs, fiat deposit tested on staging.

---

## Phase 6 — Launch Prep (Week 12)

- [ ] **Legal & compliance**
  - [ ] Privacy policy + ToS (drafted with counsel)
  - [ ] Geo-fence logic in place for blocked jurisdictions
  - [ ] KYC-lite flow for dev payouts above a threshold
- [ ] **Xade Finance brand** — resolve affiliation question; if unaffiliated, rebrand
- [ ] **Trademark** search + filing on whatever name survives
- [ ] Anti-cheat tuning: review first 4 weeks of sessions, tune cap curve + bot heuristics
- [ ] Load test: 10k concurrent PWA clients, 500 tx/s on Stellar signing path
- [ ] Pre-launch content moderation drill
- [ ] Beta waitlist + invite codes; staged rollout by cohort
- [ ] Analytics dashboards: signups, activation (D1 share), D7/D30, weekly challenges, XLM redeemed, treasury APY
- [ ] Seed 100 game sessions from internal team so day-one feed isn't empty
- [ ] Public PRD + transparency page on `xade.app/how-it-works`

**Definition of done:** private beta invitations sent; KPI dashboards live; on-call rotation set; rollback plan documented.

---

## Parallel tracks (ongoing, not phase-gated)

- **Illustration commissioning** — brief the illustrator in Phase 0; first 20 mascots needed by Phase 1, another 30 (win/loss/streak states) by Phase 3.
- **Developer docs site** (`developers.xade.app`) — stub in Phase 0, SDK reference in Phase 2, manifest spec + submission guide in Phase 5, full public in Phase 6. No 3rd-party game publishing at MVP — docs-ready so Phase 2 (post-MVP) onboards fast.
- **Treasury capitalization modelling** — ongoing finance workstream; 100k / 250k / 500k / 1M USD-equivalent scenarios feed the real Phase 4 seed.

---

## Dependency graph (critical path)

```
P0 (foundation)
  → P1 (auth/wallet/profile)
    → P2 (first game, SDK, attestation)   [CRITICAL PATH — everything downstream assumes this works]
      → P3 (feed, challenges)
      → P4 (contracts, economy)           [PARALLEL to P3 but blocks launch]
        → P5 (tournaments, games 2-5, push, fiat)
          → P6 (launch prep)
```

P3 and P4 can run in parallel after P2. P5 requires both. Contracts auditing is the hardest-to-compress dependency — start audit vendor conversations in Phase 2.

---

## Immediate next steps (first 48 hours)

1. [ ] Initialize git repo in `/Users/saikarthik/Desktop/Projects/workspace/stellar`
2. [ ] `pnpm init` + workspaces
3. [ ] `apps/web` via `create-next-app@latest --typescript --tailwind --app`
4. [ ] Install shadcn/ui + Framer Motion + Lottie
5. [ ] Port the design tokens from PRD §2 into `tailwind.config.ts`
6. [ ] Write `packages/ui/Button.tsx` and `packages/ui/Card.tsx` as the first two Soft-Brutalist primitives — everything else is built on these
7. [ ] Stand up Vercel projects for web + play subdomains
8. [ ] Book a 30-minute call with an illustrator for the mascot set brief
9. [ ] Book initial audit vendor conversations (Certora / OtterSec / Runtime Verification for Soroban)
10. [ ] Reach out to Privy dev relations to confirm Stellar support edge cases

---
