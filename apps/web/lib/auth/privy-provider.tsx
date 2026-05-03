"use client";

import { PrivyProvider as PrivyReactProvider } from "@privy-io/react-auth";
import type { ReactNode } from "react";

/**
 * Wraps the app in Privy's provider. If NEXT_PUBLIC_PRIVY_APP_ID is missing
 * (fresh clone, no env yet), we render children directly so the app is still
 * navigable — auth-gated UI just shows a "sign-in not configured" state.
 */
export function PrivyProvider({
  appId,
  children,
}: {
  appId: string | undefined;
  children: ReactNode;
}) {
  if (!appId) return <>{children}</>;

  return (
    <PrivyReactProvider
      appId={appId}
      config={{
        appearance: {
          theme: "light",
          accentColor: "#1A1A2E",
          logo: "/logo.png",
          showWalletLoginFirst: false,
        },
        loginMethods: ["email", "google", "apple"],
        // Stellar is a Privy "extended chain" — it can't be set here. The
        // login modal only knows how to auto-create Ethereum/Solana wallets,
        // so we leave both off and let WalletBinder provision the Stellar
        // embedded wallet via `useCreateWallet({ chainType: "stellar" })`
        // immediately after auth.
        embeddedWallets: {
          ethereum: { createOnLogin: "off" },
          solana: { createOnLogin: "off" },
        },
      }}
    >
      {children}
    </PrivyReactProvider>
  );
}
