import { notFound } from "next/navigation";
import { getGame } from "@/lib/games";
import { StackGame } from "@/components/games/StackGame";
import { SnakeGame } from "@/components/games/SnakeGame";
import { Game2048 } from "@/components/games/Game2048";
import { ReflexGame } from "@/components/games/ReflexGame";
import { BubblePopGame } from "@/components/games/BubblePopGame";
import { MiniCrosswordGame } from "@/components/games/MiniCrosswordGame";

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
  if (slug === "2048") return <Game2048 title={game.title} best={game.best} />;
  if (slug === "reflex") return <ReflexGame title={game.title} best={game.best} />;
  if (slug === "bubble-pop") return <BubblePopGame title={game.title} best={game.best} />;
  if (slug === "mini-crossword") return <MiniCrosswordGame title={game.title} best={game.best} />;
  notFound();
}
