import { z } from "zod";

/**
 * Env schema. Server-only keys require runtime `PRIVY_APP_SECRET` etc. only when
 * features that need them are exercised — everything is optional at boot so the
 * app loads even on a fresh clone with an empty .env.
 */
const optionalUrl = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().url().optional(),
);

const optionalString = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? undefined : v),
  z.string().optional(),
);

const serverSchema = z.object({
  DATABASE_URL: optionalUrl,
  PRIVY_APP_SECRET: optionalString,
  STELLAR_NETWORK: z.enum(["testnet", "public"]).default("testnet"),
  LAUNCHTUBE_ENDPOINT: optionalUrl,
  LAUNCHTUBE_AUTH_TOKEN: optionalString,
  STELLAR_SPONSOR_PUBLIC: optionalString,
  STELLAR_SPONSOR_SECRET: optionalString,
  STELLAR_HORIZON_URL: optionalUrl,
  /**
   * Admin token gating /api/admin/payout — manual weekly payout trigger.
   * Demo only. Pre-mainnet, replace with a real auth check.
   */
  ADMIN_TOKEN: optionalString,
});

const clientSchema = z.object({
  NEXT_PUBLIC_PRIVY_APP_ID: z.string().optional(),
});

const serverParsed = serverSchema.safeParse(process.env);
if (!serverParsed.success) {
  console.error("Invalid server env", serverParsed.error.flatten().fieldErrors);
  throw new Error("Invalid server environment");
}

const clientParsed = clientSchema.safeParse({
  NEXT_PUBLIC_PRIVY_APP_ID: process.env.NEXT_PUBLIC_PRIVY_APP_ID,
});
if (!clientParsed.success) {
  console.error("Invalid client env", clientParsed.error.flatten().fieldErrors);
  throw new Error("Invalid client environment");
}

export const env = { ...serverParsed.data, ...clientParsed.data };

export const isAuthConfigured = () =>
  Boolean(env.NEXT_PUBLIC_PRIVY_APP_ID && env.PRIVY_APP_SECRET);

export const isDbConfigured = () => Boolean(env.DATABASE_URL);

/**
 * True when we have a sponsor keypair we can sign txns with. We submit
 * directly via Horizon, so Launchtube creds are optional (kept for future
 * fee-bump wrapping when QPS grows).
 */
export const isOnchainConfigured = () =>
  Boolean(env.STELLAR_SPONSOR_PUBLIC && env.STELLAR_SPONSOR_SECRET);

export const horizonUrl = () =>
  env.STELLAR_HORIZON_URL ??
  (env.STELLAR_NETWORK === "public"
    ? "https://horizon.stellar.org"
    : "https://horizon-testnet.stellar.org");

export const stellarExpertBase = () =>
  env.STELLAR_NETWORK === "public"
    ? "https://stellar.expert/explorer/public"
    : "https://stellar.expert/explorer/testnet";
