import "server-only";
import { createDb, type Db } from "@xade/db";
import { env, isDbConfigured } from "@/env";

let cached: Db | null = null;

/**
 * Returns a Drizzle client, or null if DATABASE_URL isn't set.
 * Consumers must handle the null case (mock path in dev) rather than throwing —
 * this keeps the app bootable against a bare .env.
 */
export function getDb(): Db | null {
  if (!isDbConfigured()) return null;
  if (cached) return cached;
  cached = createDb(env.DATABASE_URL!);
  return cached;
}
