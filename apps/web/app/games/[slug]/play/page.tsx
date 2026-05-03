import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import { StackGame } from "@/components/games/StackGame";
import { SnakeGame } from "@/components/games/SnakeGame";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const g = getGame(slug);
  return { title: g ? `Playing ${g.title} — Xade` : "Game — Xade" };
}

export default async function PlayPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game || game.status !== "live") notFound();

  if (slug === "stack") return <StackGame title={game.title} best={game.best} />;
  if (slug === "snake") return <SnakeGame title={game.title} best={game.best} />;
  notFound();
}
