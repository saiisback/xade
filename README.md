# Xade

A social arcade on Stellar.

Xade is a mobile-first PWA that wraps a Farcaster-like social layer (feed, follows, posts, comments, DMs) around a library of skill-based casual mini-games. Players earn points by playing; points convert weekly into a pro-rata share of XLM funded by treasury yield — never per-play payouts, never the principal.

The frontend is intentionally Web2-feeling. Wallets are abstracted via Privy embedded wallets and Launchtube fee sponsorship; the chain is plumbing, not UX.

> Status: pre-mainnet. Testnet by default. The canonical product spec is `docs/plans/2026-04-20-xade-prd.md`.

## Stack

- **Frontend**: Next.js 15 (App Router, Turbopack) · React 19 · Tailwind · Framer Motion
- **Auth / wallets**: Privy (embedded wallets, server-auth)
- **Chain**: Stellar SDK · Soroban · Launchtube (sponsored tx)
- **Backend**: Next.js Server Actions + route handlers
- **Data**: Postgres + Drizzle ORM
- **Tooling**: pnpm workspaces · Biome · TypeScript 5.7

## Repo layout

```
apps/
  web/                Next.js 15 PWA — all user-facing routes and API
packages/
  db/                 Drizzle schema, client, migrations (@xade/db)
  ui/                 Design system, tokens, Tailwind preset (@xade/ui)
docs/
  plans/              PRD, implementation plan, mainnet launch plan
```

Key routes in `apps/web/app`:

| Route | Purpose |
|---|---|
| `/` | Landing / home |
| `/onboarding` | Handle pick + Privy login + wallet bind |
| `/feed` | Social feed |
| `/games`, `/games/[slug]` | Game library + play surface (Snake, Stack today) |
| `/leaderboard` | Per-game and global leaderboards |
| `/rewards` | Weekly XLM share + claim |
| `/friends` | Follows / discovery |
| `/me`, `/[handle]` | Own profile and public profiles |
| `/how-it-works` | Public explainer |
| `/api/admin/*` | Admin-only (payout trigger), gated by `ADMIN_TOKEN` |

## Getting started

Requires Node ≥ 20 and pnpm 10.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # fill in values
pnpm --filter @xade/db db:push                 # apply schema to DATABASE_URL
pnpm dev                                       # next dev on :3000
```

### Environment

Configured in `apps/web/.env.local`. See `apps/web/.env.example` for the full list. Minimum to boot:

- `DATABASE_URL` — Postgres (Neon, Supabase, or local)
- `NEXT_PUBLIC_PRIVY_APP_ID`, `PRIVY_APP_SECRET` — from the Privy dashboard
- `STELLAR_NETWORK` — `testnet` (default) or `public`

Optional but needed for full flows:

- `STELLAR_HORIZON_URL` — override the default Horizon
- `LAUNCHTUBE_ENDPOINT`, `LAUNCHTUBE_AUTH_TOKEN` — fee sponsorship
- `STELLAR_SPONSOR_PUBLIC`, `STELLAR_SPONSOR_SECRET` — funds new-user reserves and signs receipts/payouts. **Never commit the secret.**
- `ADMIN_TOKEN` — gates `/api/admin/payout`. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## Scripts

Root (run from repo root):

| Command | What it does |
|---|---|
| `pnpm dev` | Run the web app (`apps/web`) on :3000 |
| `pnpm build` | Build all workspaces |
| `pnpm typecheck` | `tsc --noEmit` across workspaces |
| `pnpm lint` | Biome check |
| `pnpm format` | Biome format-write |
| `pnpm clean` | Remove `.next`, `dist`, and `node_modules` everywhere |

Database (in `packages/db`):

| Command | What it does |
|---|---|
| `pnpm --filter @xade/db db:generate` | Generate a new migration from schema |
| `pnpm --filter @xade/db db:migrate` | Apply pending migrations |
| `pnpm --filter @xade/db db:push` | Push schema directly (dev) |
| `pnpm --filter @xade/db db:studio` | Open Drizzle Studio |

## Design system

Soft Brutalism: 1.5px black strokes, hard-offset shadows, pastel accents, deep-navy CTAs. Tokens and the Tailwind preset live in `packages/ui`. See PRD §2 for the full token set.

## Economics in one paragraph

Three independent flows: (1) **tournament fees** cover ops, (2) **treasury yield** funds user rewards, (3) **dev rev-share** pays third-party game publishers. Principal in the treasury is never spent — only yield is distributed. MVP is single-player skill games only; no real-time PvP and no chance-based mechanics.

## Further reading

- `docs/plans/2026-04-20-xade-prd.md` — product requirements, design tokens, economy
- `docs/plans/2026-04-20-xade-implementation-plan.md` — engineering plan
- `docs/plans/2026-05-02-mainnet-launch-plan.md` — launch checklist
