import { Card } from "@xade/ui";
import { ArrowLeft, Flame, Heart, MessageCircle, Share2 } from "lucide-react";
import Link from "next/link";
import { Mascot, type MascotId } from "@/lib/mascots";

export const metadata = {
  title: "Feed — Xade",
};

type Post = {
  id: string;
  handle: string;
  display: string;
  mascot: MascotId;
  tone: "mint" | "lilac" | "sky" | "peach" | "butter" | "blush";
  when: string;
  kind: "score" | "note" | "milestone";
  title: string;
  body: string;
  game?: string;
  score?: string;
  likes: number;
  replies: number;
  liked?: boolean;
};

const FEED: Post[] = [
  {
    id: "1",
    handle: "zee",
    display: "Zee",
    mascot: "orb",
    tone: "mint",
    when: "2m",
    kind: "score",
    title: "new Stack best",
    body: "finally got past that wobble at tile 40. the trick is tapping a hair late.",
    game: "Stack",
    score: "24,180",
    likes: 24,
    replies: 3,
  },
  {
    id: "2",
    handle: "kiro",
    display: "Kiro",
    mascot: "shard",
    tone: "lilac",
    when: "14m",
    kind: "milestone",
    title: "4-week streak",
    body: "showing up > going hard once. XLM claim compounding nicely.",
    likes: 41,
    replies: 8,
    liked: true,
  },
  {
    id: "3",
    handle: "mimi",
    display: "Mimi",
    mascot: "brick",
    tone: "blush",
    when: "1h",
    kind: "note",
    title: "crossword gripe",
    body: "5 across on today's mini is bordering on cruel. that's all I'll say.",
    likes: 17,
    replies: 12,
  },
  {
    id: "4",
    handle: "dune",
    display: "Dune",
    mascot: "spark",
    tone: "butter",
    when: "2h",
    kind: "score",
    title: "Snake climb",
    body: "from #412 to #87 this week. the low-density grid phase is where it's won.",
    game: "Snake",
    score: "8,922",
    likes: 29,
    replies: 5,
  },
];

export default function FeedPage() {
  return (
    <main className="mx-auto max-w-[480px] px-5 pb-28 pt-10">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 font-mono text-xs text-ink-600 hover:text-ink-900"
      >
        <ArrowLeft className="h-3 w-3" strokeWidth={2.25} />
        home
      </Link>

      <header className="mb-6 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-600">feed</p>
          <h1 className="mt-1 font-display text-4xl tracking-display leading-[1.05]">
            The arcade talks.
          </h1>
        </div>
        <Link
          href="/friends"
          className="inline-flex h-11 shrink-0 items-center rounded-pill border-brut border-ink-900 bg-card px-5 font-sans text-sm font-semibold transition-all duration-micro ease-squish hover:bg-pastel-sky"
        >
          Friends
        </Link>
      </header>

      <Card tone="white" elevation="sm" padding="md" className="mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-pastel-butter">
            <Mascot id="shard" width={28} height={28} />
          </div>
          <button
            type="button"
            className="flex-1 rounded-pill border-brut border-ink-900 bg-card px-4 py-2.5 text-left font-sans text-sm text-ink-400 transition-colors hover:bg-pastel-sky"
          >
            Share a run…
          </button>
        </div>
      </Card>

      <div className="space-y-4">
        {FEED.map((post) => (
          <Card key={post.id} tone={post.tone} elevation="sm" padding="md">
            <div className="flex items-start gap-3">
              <Link
                href={`/@${post.handle}`}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border-brut border-ink-900 bg-card"
              >
                <Mascot id={post.mascot} width={32} height={32} />
              </Link>
              <div className="flex-1">
                <div className="flex items-center gap-2 text-sm">
                  <Link href={`/@${post.handle}`} className="font-semibold hover:underline">
                    {post.display}
                  </Link>
                  <span className="font-mono text-xs text-ink-400">@{post.handle}</span>
                  <span className="font-mono text-xs text-ink-400">· {post.when}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <KindBadge kind={post.kind} />
                  <p className="font-display text-lg leading-none tracking-display">
                    {post.title}
                  </p>
                </div>
                <p className="mt-2 text-sm text-ink-600">{post.body}</p>

                {post.kind === "score" && post.game && post.score && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-pill border-brut border-ink-900 bg-card px-3 py-1.5 shadow-brut-sm">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-ink-600">
                      {post.game}
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink-900">
                      {post.score}
                    </span>
                  </div>
                )}

                <div className="mt-4 flex items-center gap-1">
                  <Action
                    icon={
                      <Heart
                        className="h-4 w-4"
                        strokeWidth={2.25}
                        fill={post.liked ? "currentColor" : "none"}
                      />
                    }
                    count={post.likes}
                  />
                  <Action
                    icon={<MessageCircle className="h-4 w-4" strokeWidth={2.25} />}
                    count={post.replies}
                  />
                  <Action icon={<Share2 className="h-4 w-4" strokeWidth={2.25} />} />
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}

function KindBadge({ kind }: { kind: Post["kind"] }) {
  if (kind === "score") {
    return (
      <span className="inline-flex h-5 items-center gap-1 rounded-pill border-brut border-ink-900 bg-card px-1.5 font-mono text-[9px] uppercase tracking-widest">
        <Flame className="h-2.5 w-2.5" strokeWidth={2.5} fill="currentColor" /> score
      </span>
    );
  }
  if (kind === "milestone") {
    return (
      <span className="inline-flex h-5 items-center rounded-pill border-brut border-ink-900 bg-card px-1.5 font-mono text-[9px] uppercase tracking-widest">
        milestone
      </span>
    );
  }
  return (
    <span className="inline-flex h-5 items-center rounded-pill border-brut border-ink-900 bg-card px-1.5 font-mono text-[9px] uppercase tracking-widest">
      note
    </span>
  );
}

function Action({ icon, count }: { icon: React.ReactNode; count?: number }) {
  return (
    <button
      type="button"
      className="inline-flex h-9 items-center gap-1.5 rounded-pill px-2.5 font-mono text-xs text-ink-600 transition-colors hover:bg-card"
    >
      {icon}
      {count !== undefined && <span>{count}</span>}
    </button>
  );
}
