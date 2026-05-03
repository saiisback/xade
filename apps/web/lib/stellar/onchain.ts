import "server-only";
import {
  Asset,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { env, horizonUrl, isOnchainConfigured, stellarExpertBase } from "@/env";

/**
 * Demo-tier Stellar txns. Sponsor wallet pays for everything.
 *
 *   1. `sponsorAccountCreation(dest)` — `create_account` op funding `dest`
 *      with 1 XLM (the base reserve). Required so the user's Privy-embedded
 *      wallet exists on-chain. Visible on stellar.expert.
 *
 *   2. `submitOnchainReceipt({ user, game, score, runId })` — 1-stroop
 *      sponsor→user payment with memo `xade:<game>:<score>`. Lights up the
 *      user's wallet on every game over.
 *
 *   3. `payoutToUser({ dest, amountStroops, memo })` — used by the manual
 *      weekly payout admin route.
 *
 * All three no-op gracefully when env isn't fully wired (e.g. fresh clone
 * without sponsor secrets) so the rest of the app keeps working.
 */

type Submitted = {
  ok: true;
  txHash: string;
  network: "public" | "testnet";
  explorerUrl: string;
};
type SkippedOrFailed = { ok: false; reason: string };
type Result = Submitted | SkippedOrFailed;

const MIN_FEE = "1000"; // 0.0001 XLM cap-fee, generous for demo

function networkPassphrase(): string {
  return env.STELLAR_NETWORK === "public" ? Networks.PUBLIC : Networks.TESTNET;
}

function explorerTx(hash: string): string {
  return `${stellarExpertBase()}/tx/${hash}`;
}

function getSponsor(): { keypair: Keypair; server: Horizon.Server } | null {
  if (!isOnchainConfigured()) return null;
  try {
    const keypair = Keypair.fromSecret(env.STELLAR_SPONSOR_SECRET!);
    if (keypair.publicKey() !== env.STELLAR_SPONSOR_PUBLIC) {
      console.error("[stellar] sponsor public/secret mismatch");
      return null;
    }
    const server = new Horizon.Server(horizonUrl());
    return { keypair, server };
  } catch (err) {
    console.error("[stellar] sponsor key parse failed", err);
    return null;
  }
}

async function buildSignSubmit(
  build: (b: TransactionBuilder) => TransactionBuilder,
  memo?: Memo,
): Promise<Result> {
  const sponsor = getSponsor();
  if (!sponsor) return { ok: false, reason: "onchain_not_configured" };

  try {
    const account = await sponsor.server.loadAccount(sponsor.keypair.publicKey());
    let builder = new TransactionBuilder(account, {
      fee: MIN_FEE,
      networkPassphrase: networkPassphrase(),
    });
    builder = build(builder).setTimeout(60);
    if (memo) builder = builder.addMemo(memo);
    const tx = builder.build();
    tx.sign(sponsor.keypair);
    const res = await sponsor.server.submitTransaction(tx);
    return {
      ok: true,
      txHash: res.hash,
      network: env.STELLAR_NETWORK === "public" ? "public" : "testnet",
      explorerUrl: explorerTx(res.hash),
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[stellar] submit failed", msg);
    return { ok: false, reason: `submit_failed:${msg.slice(0, 80)}` };
  }
}

/* -------------------------------------------------------------------------- */
/* 1. Account creation                                                        */
/* -------------------------------------------------------------------------- */

export async function sponsorAccountCreation(destinationPublic: string): Promise<Result> {
  // Skip if dest already exists — create_account will fail on a funded account.
  const sponsor = getSponsor();
  if (!sponsor) return { ok: false, reason: "onchain_not_configured" };

  try {
    await sponsor.server.loadAccount(destinationPublic);
    return { ok: false, reason: "already_funded" };
  } catch {
    /* not found — proceed to create */
  }

  return buildSignSubmit(
    (b) =>
      b.addOperation(
        Operation.createAccount({
          destination: destinationPublic,
          startingBalance: "1.5", // base reserve + buffer for ~1 op subentry
        }),
      ),
    Memo.text("xade:create"),
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Per-run receipt                                                         */
/* -------------------------------------------------------------------------- */

export async function submitOnchainReceipt(args: {
  userPublic: string;
  gameSlug: string;
  score: number;
  runId: string;
}): Promise<Result> {
  // Memo text is capped at 28 bytes. Keep score short; gameSlug short; drop runId.
  const memoText = `xade:${args.gameSlug}:${args.score}`.slice(0, 28);

  return buildSignSubmit(
    (b) =>
      b.addOperation(
        Operation.payment({
          destination: args.userPublic,
          asset: Asset.native(),
          amount: "0.0000001", // 1 stroop
        }),
      ),
    Memo.text(memoText),
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Manual payout                                                           */
/* -------------------------------------------------------------------------- */

export async function payoutToUser(args: {
  destinationPublic: string;
  amountStroops: number;
  memo?: string;
}): Promise<Result> {
  if (!Number.isInteger(args.amountStroops) || args.amountStroops <= 0) {
    return { ok: false, reason: "invalid_amount" };
  }
  // SDK expects whole-XLM string; convert from stroops.
  const xlm = (args.amountStroops / 10_000_000).toFixed(7);

  return buildSignSubmit(
    (b) =>
      b.addOperation(
        Operation.payment({
          destination: args.destinationPublic,
          asset: Asset.native(),
          amount: xlm,
        }),
      ),
    args.memo ? Memo.text(args.memo.slice(0, 28)) : undefined,
  );
}
