"use client";

import { cn } from "@xade/ui";
import { Gamepad2, Home, Sparkles, Trophy, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Item = {
  href: string;
  label: string;
  icon: ReactNode;
  match?: (path: string) => boolean;
};

const items: Item[] = [
  { href: "/", label: "Home", icon: <Home className="h-5 w-5" strokeWidth={2.25} />, match: (p) => p === "/" },
  {
    href: "/games",
    label: "Games",
    icon: <Gamepad2 className="h-5 w-5" strokeWidth={2.25} />,
    match: (p) => p.startsWith("/games"),
  },
  {
    href: "/leaderboard",
    label: "Ranks",
    icon: <Trophy className="h-5 w-5" strokeWidth={2.25} />,
    match: (p) => p.startsWith("/leaderboard"),
  },
  {
    href: "/rewards",
    label: "Rewards",
    icon: <Sparkles className="h-5 w-5" strokeWidth={2.25} />,
    match: (p) => p.startsWith("/rewards"),
  },
  {
    href: "/me",
    label: "You",
    icon: <UserRound className="h-5 w-5" strokeWidth={2.25} />,
    match: (p) => p === "/me" || p.startsWith("/@"),
  },
];

export function BottomNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-3 z-30 mx-auto max-w-[480px] px-5">
      <div className="pointer-events-auto flex items-center justify-between gap-1 rounded-md border-brut border-ink-900 bg-card px-2 py-2 shadow-brut-md">
        {items.map((item) => {
          const active = item.match ? item.match(pathname) : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-md text-ink-600 transition-all duration-micro ease-squish",
                "hover:text-ink-900",
                active && "bg-pastel-lilac text-ink-900",
              )}
            >
              {item.icon}
              <span className="font-mono text-[9px] uppercase tracking-widest">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
