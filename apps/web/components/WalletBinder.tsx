"use client";

import { usePrivy } from "@privy-io/react-auth";
import { useCreateWallet } from "@privy-io/react-auth/extended-chains";
import { useEffect, useRef } from "react";
import { ensureUser } from "@/app/actions/profile";

/**
 * Stellar is an "extended chain" in Privy v2 — the login modal only auto-creates
 * Ethereum/Solana wallets. We have to provision the Stellar embedded wallet
 * ourselves once the user is authenticated, then sync its address to our DB.
 *
 * Read order: pull the Stellar wallet out of `linkedAccounts` (typed as
 * `wallet` with `chainType === "stellar"`). If none exists yet, call
 * `createWallet({ chainType: "stellar" })` once and use the returned address.
 */
export function WalletBinder() {
  const { authenticated, ready, user } = usePrivy();
  const { createWallet } = useCreateWallet();
  const last = useRef<string | null>(null);
  const creating = useRef(false);

  useEffect(() => {
    if (!ready || !authenticated || !user) return;

    const stellarAccount = user.linkedAccounts.find(
      (a): a is typeof a & { address: string; chainType: string } =>
        a.type === "wallet" && (a as { chainType?: string }).chainType === "stellar",
    );

    if (stellarAccount?.address) {
      if (last.current === stellarAccount.address) return;
      last.current = stellarAccount.address;
      ensureUser(stellarAccount.address).catch(() => {});
      return;
    }

    if (creating.current) return;
    creating.current = true;
    createWallet({ chainType: "stellar" })
      .then((res) => {
        const addr = res.wallet.address;
        if (!addr || last.current === addr) return;
        last.current = addr;
        return ensureUser(addr);
      })
      .catch(() => {})
      .finally(() => {
        creating.current = false;
      });
  }, [ready, authenticated, user, createWallet]);

  return null;
}
