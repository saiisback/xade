import type { PastelToken } from "@xade/ui";

export type GameCategory = "Arcade" | "Puzzle" | "Word" | "Reflex";

export type GameStatus = "live" | "soon";

export type Game = {
  slug: string;
  title: string;
  tag: GameCategory;
  tone: PastelToken;
  art: string | null;
  best: string;
  tagline: string;
  description: string;
  howToPlay: string[];
  status: GameStatus;
  playersThisWeek: number;
  avgPlayTime: string;
};

export const GAMES: Game[] = [
  {
    slug: "stack",
    title: "Stack",
    tag: "Arcade",
    tone: "mint",
    art: "/hero-stack.png",
    best: "18,420",
    tagline: "Tap at the right moment. Don't miss.",
    description:
      "Blocks glide across the screen. Tap to drop. The part that overhangs snaps off. Keep stacking until the tower is a pixel wide.",
    howToPlay: [
      "Tap anywhere to lock the current block.",
      "Perfect landings grow the block — a small combo score kicks in.",
      "Miss the platform entirely and the run ends.",
    ],
    status: "live",
    playersThisWeek: 3412,
    avgPlayTime: "1m 40s",
  },
  {
    slug: "snake",
    title: "Snake",
    tag: "Arcade",
    tone: "lilac",
    art: "/hero-social.png",
    best: "9,310",
    tagline: "The original. Swipe. Eat. Don't crash.",
    description:
      "A snake, a pellet, a grid. Swipe to steer, pick up pellets to grow. Ends when you bite yourself or wall.",
    howToPlay: [
      "Swipe up, down, left, or right to change direction.",
      "Each pellet adds one segment and bumps your score.",
      "You can't reverse into your own neck — plan the turn early.",
    ],
    status: "live",
    playersThisWeek: 2108,
    avgPlayTime: "2m 10s",
  },
  {
    slug: "bubble-pop",
    title: "Bubble Pop",
    tag: "Puzzle",
    tone: "blush",
    art: null,
    best: "12,700",
    tagline: "Match three. Chain combos. Clear the board.",
    description:
      "Tap clusters of two or more same-coloured bubbles to pop. Bigger clusters score more, gravity collapses what's left.",
    howToPlay: [
      "Tap any cluster of 2+ touching bubbles of the same colour to pop them.",
      "Score grows quadratically with cluster size — chase the big groups.",
      "Run ends when no two same-coloured bubbles touch.",
    ],
    status: "live",
    playersThisWeek: 0,
    avgPlayTime: "3m 00s",
  },
  {
    slug: "mini-crossword",
    title: "Mini Crossword",
    tag: "Word",
    tone: "butter",
    art: null,
    best: "2:41",
    tagline: "Five by five. One puzzle a day.",
    description:
      "A tiny crossword refreshed every day. Fast players clear it in under a minute. Points scale inversely with time.",
    howToPlay: [
      "Tap a square to start a clue. Tap again to swap across/down.",
      "Type letters with the on-screen keyboard.",
      "Solve all clues — faster times earn more points.",
    ],
    status: "live",
    playersThisWeek: 0,
    avgPlayTime: "2m 40s",
  },
  {
    slug: "2048",
    title: "2048",
    tag: "Puzzle",
    tone: "sky",
    art: null,
    best: "16,384",
    tagline: "Slide, merge, double. Keep going.",
    description:
      "Tiles slide all the way across when you swipe. Matching tiles merge and double. The grid keeps filling.",
    howToPlay: [
      "Swipe in any direction — all tiles slide that way.",
      "Equal tiles merge into their sum.",
      "Fill the grid with no legal move and the run ends.",
    ],
    status: "live",
    playersThisWeek: 0,
    avgPlayTime: "4m 30s",
  },
  {
    slug: "reflex",
    title: "Reflex",
    tag: "Reflex",
    tone: "peach",
    art: null,
    best: "0.214s",
    tagline: "Wait. Wait. Now.",
    description:
      "The card turns green at a random instant. Tap. Your reaction time is your score. Tap early, it's a foul.",
    howToPlay: [
      "Hold your thumb near the card and wait.",
      "The moment it turns green, tap.",
      "Five rounds. Median time is your run score.",
    ],
    status: "live",
    playersThisWeek: 0,
    avgPlayTime: "45s",
  },
];

export const CATEGORIES: GameCategory[] = ["Arcade", "Puzzle", "Word", "Reflex"];

export function getGame(slug: string): Game | undefined {
  return GAMES.find((g) => g.slug === slug);
}
