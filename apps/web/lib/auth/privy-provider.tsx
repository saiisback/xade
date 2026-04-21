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
          logo: "/icon-192.png",
          showWalletLoginFirst: false,
        },
        loginMethods: ["email", "google", "apple"],
        embeddedWallets: {
          createOnLogin: "users-without-wallets",
          requireUserPasswordOnCreate: false,
        },
        // Privy Stellar support is enabled via dashboard; chain config is not
        // part of the client provider shape.
      }}
    >
      {children}
    </PrivyReactProvider>
  );
}
