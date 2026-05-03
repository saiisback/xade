import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { WalletBinder } from "@/components/WalletBinder";
import { env, isAuthConfigured } from "@/env";
import { Providers } from "./providers";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-display",
});

const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Xade — a social arcade on Stellar",
  description:
    "Play classic mini-games, stack points, earn a share of the weekly rewards pool. A social arcade on Stellar.",
  applicationName: "Xade",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#F7F7F2",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="bg-canvas text-ink-900 font-sans antialiased">
        <Providers privyAppId={env.NEXT_PUBLIC_PRIVY_APP_ID}>
          {isAuthConfigured() && <WalletBinder />}
          {children}
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
