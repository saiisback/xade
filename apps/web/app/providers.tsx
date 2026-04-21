"use client";

import type { ReactNode } from "react";
import { PrivyProvider } from "@/lib/auth/privy-provider";

export function Providers({
  privyAppId,
  children,
}: {
  privyAppId: string | undefined;
  children: ReactNode;
}) {
  return <PrivyProvider appId={privyAppId}>{children}</PrivyProvider>;
}
