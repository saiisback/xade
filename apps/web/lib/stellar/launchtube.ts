import "server-only";
import { env } from "@/env";

/**
 * Launchtube fee-sponsorship stub.
 *
 * Real flow (TODO when LAUNCHTUBE_* envs are provisioned):
 *   1. Build a Stellar transaction that creates or touches the user's account
 *      (create_account with the 1 XLM base reserve, signed by the sponsor key).
 *   2. POST it to LAUNCHTUBE_ENDPOINT with LAUNCHTUBE_AUTH_TOKEN as bearer.
 *   3. Launchtube submits on-chain with fee-bump wrap so the user pays nothing.
 *
 * For now this is a no-op that returns `{ sponsored: false }` when envs are
 * missing, so the signup flow works end-to-end in dev without a real sponsor
 * account.
 */
export type SponsorResult =
  | { sponsored: true; txHash: string }
  | { sponsored: false; reason: string };

export async function sponsorAccountCreation(destinationPublic: string): Promise<SponsorResult> {
  if (!env.LAUNCHTUBE_ENDPOINT || !env.LAUNCHTUBE_AUTH_TOKEN || !env.STELLAR_SPONSOR_PUBLIC) {
    return { sponsored: false, reason: "launchtube_not_configured" };
  }

  // TODO(phase-1): build Stellar create_account tx from STELLAR_SPONSOR_PUBLIC
  // → destinationPublic, sign with platform signer, POST to Launchtube.
  //
  // Intentionally not calling network here until we have real sponsor keys
  // provisioned and a Stellar transaction builder wired up.
  return { sponsored: false, reason: "not_yet_implemented" };
}
