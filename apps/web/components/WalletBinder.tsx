"use client";

import { usePrivy, useWallets } from "@privy-io/react-auth";
import { useEffect, useRef } from "react";
import { ensureUser } from "@/app/actions/profile";

/**
 * Runs on every authed page: if Privy says the user is authenticated, we sync
 * the wallet address to our DB via `ensureUser` (idempotent). We don't inspect
 * chain type here because Privy's public wallet shape is kept loose — a user
 * may have multiple connected wallets and embedded/external get surfaced
 * together. We pick the first and trust the Privy dashboard to scope login
 * methods to Stellar embedded wallets only.
 */
export function WalletBinder() {
  const { authenticated, ready, user } = usePrivy();
  const { wallets } = useWallets();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !authenticated) return;
    const pub = wallets[0]?.address ?? user?.wallet?.address;
    const key = pub ?? "";
    if (last.current === key) return;
    last.current = key;
    ensureUser(pub).catch(() => {});
  }, [ready, authenticated, wallets, user?.wallet?.address]);

  return null;
}
