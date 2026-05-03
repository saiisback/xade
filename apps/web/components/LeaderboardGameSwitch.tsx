import { cn } from "@xade/ui";
import Link from "next/link";
import type { Game } from "@/lib/games";

type Props = {
  games: Game[];
  /** active selection — null means "all games" / global weekly */
  active: string | null;
};

export function LeaderboardGameSwitch({ games, active }: Props) {
  return (
    <div className="mb-8 -mx-5 overflow-x-auto px-5">
      <div className="flex min-w-max gap-2">
        <Pill href="/leaderboard" active={active === null}>
          All games
        </Pill>
        {games.map((g) => (
          <Pill
            key={g.slug}
            href={`/leaderboard?game=${g.slug}`}
            active={active === g.slug}
            disabled={g.status === "soon"}
          >
            {g.title}
          </Pill>
        ))}
      </div>
    </div>
  );
}

function Pill({
  href,
  active,
  disabled,
  children,
}: {
  href: string;
  active: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const className = cn(
    "inline-flex h-9 shrink-0 items-center rounded-pill border-brut border-ink-900 px-4 font-sans text-sm font-semibold transition-all duration-micro ease-squish",
    active
      ? "bg-ink-900 text-cta-ink shadow-brut-sm"
      : "bg-card text-ink-900 hover:bg-pastel-lilac",
    disabled && "opacity-40 cursor-not-allowed pointer-events-none",
  );

  if (disabled) {
    return (
      <span className={className} aria-disabled>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
