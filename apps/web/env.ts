import { z } from "zod";

/**
 * Env schema. Server-only keys require runtime `PRIVY_APP_SECRET` etc. only when
 * features that need them are exercised — everything is optional at boot so the
 * app loads even on a fresh clone with an empty .env.
 */
const serverSchema = z.object({
  DATABASE_URL: z.string().url().optional(),
  PRIVY_APP_SECRET: z.string().optional(),
  STELLAR_NETWORK: z.enum(["testnet", "public"]).default("testnet"),
  LAUNCHTUBE_ENDPOINT: z.string().url().optional(),
  LAUNCHTUBE_AUTH_TOKEN: z.string().optional(),
  STELLAR_SPONSOR_PUBLIC: z.string().optional(),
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
