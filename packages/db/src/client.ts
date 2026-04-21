import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Creates a Drizzle client from a Postgres URL.
 * The underlying `postgres` client is reused across hot reloads in dev via a
 * globalThis handle — avoids "too many connections" during Next's file-watcher
 * restart cycles.
 */
type GlobalWithConn = typeof globalThis & {
  __xadePgSql?: ReturnType<typeof postgres>;
};

function getSql(url: string) {
  const g = globalThis as GlobalWithConn;
  if (!g.__xadePgSql) {
    g.__xadePgSql = postgres(url, { max: 10, idle_timeout: 20 });
  }
  return g.__xadePgSql;
}

export function createDb(url: string): PostgresJsDatabase<typeof schema> {
  return drizzle(getSql(url), { schema });
}

export type Db = PostgresJsDatabase<typeof schema>;
export { schema };
