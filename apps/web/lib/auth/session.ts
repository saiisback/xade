import "server-only";
import { PrivyClient, type AuthTokenClaims } from "@privy-io/server-auth";
import { cookies } from "next/headers";
import { env, isAuthConfigured } from "@/env";

/**
 * Server-side Privy client — singleton.
 */
let client: PrivyClient | null = null;
function getClient(): PrivyClient | null {
  if (!isAuthConfigured()) return null;
  if (client) return client;
  client = new PrivyClient(env.NEXT_PUBLIC_PRIVY_APP_ID!, env.PRIVY_APP_SECRET!);
  return client;
}

/**
 * Resolves the current Privy session from cookies.
 * Returns null if not signed in or auth isn't configured.
 */
export async function getPrivySession(): Promise<AuthTokenClaims | null> {
  const c = getClient();
  if (!c) return null;

  const store = await cookies();
  const token = store.get("privy-token")?.value ?? store.get("privy-id-token")?.value;
  if (!token) return null;

  try {
    return await c.verifyAuthToken(token);
  } catch {
    return null;
  }
}

export async function getPrivyUser(privyDid: string) {
  const c = getClient();
  if (!c) return null;
  try {
    return await c.getUser(privyDid);
  } catch {
    return null;
  }
}
