"use client";

import { Check, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleFollow } from "@/app/actions/profile";

type Props = {
  targetUserId: string;
  initialFollowing: boolean;
};

export function FollowButton({ targetUserId, initialFollowing }: Props) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  function onClick() {
    const next = !following;
    setFollowing(next); // optimistic
    startTransition(async () => {
      const res = await toggleFollow(targetUserId);
      if (!res.ok) {
        setFollowing(!next); // rollback
        return;
      }
      setFollowing(res.data.following);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className={
        following
          ? "inline-flex h-9 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-card px-4 font-sans text-sm font-semibold text-ink-900 hover:bg-pastel-blush"
          : "inline-flex h-9 items-center gap-1.5 rounded-pill border-brut border-ink-900 bg-cta px-4 font-sans text-sm font-semibold text-cta-ink shadow-brut-sm transition-all duration-micro ease-squish hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brut-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
      }
    >
      {following ? (
        <>
          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          Following
        </>
      ) : (
        <>
          <UserPlus className="h-3.5 w-3.5" strokeWidth={2.5} />
          Follow
        </>
      )}
    </button>
  );
}
