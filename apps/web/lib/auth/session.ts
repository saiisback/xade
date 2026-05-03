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
  if (!c) {
    console.log("[privy-session] no client (auth not configured)");
    return null;
  }

  const store = await cookies();
  const allCookies = store.getAll().map((x) => x.name);
  const token = store.get("privy-token")?.value ?? store.get("privy-id-token")?.value;
  if (!token) {
    console.log("[privy-session] NO TOKEN. cookies:", allCookies);
    return null;
  }

  try {
    const claims = await c.verifyAuthToken(token);
    console.log("[privy-session] OK userId=", claims.userId);
    return claims;
  } catch (err) {
    console.log(
      "[privy-session] verify FAILED:",
      err instanceof Error ? err.message : String(err),
      "cookies:",
      allCookies,
    );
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
