import "server-only";
import { sponsorAccountCreation as realSponsorAccountCreation } from "@/lib/stellar/onchain";

/**
 * Compatibility shim. Earlier code paths (e.g. `ensureUser`) imported from
 * here. Real implementation lives in `./onchain` now — sponsor signs and
 * submits via Horizon directly. Launchtube fee-bump wrapping is a future
 * optimisation when QPS makes it worth the extra moving part.
 */
export type SponsorResult =
  | { sponsored: true; txHash: string; explorerUrl: string }
  | { sponsored: false; reason: string };

export async function sponsorAccountCreation(destinationPublic: string): Promise<SponsorResult> {
  const res = await realSponsorAccountCreation(destinationPublic);
  if (res.ok) {
    return { sponsored: true, txHash: res.txHash, explorerUrl: res.explorerUrl };
  }
  return { sponsored: false, reason: res.reason };
}
