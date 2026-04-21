"use client";

import { Button, Card } from "@xade/ui";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  checkHandleAvailable,
  claimHandle,
  type ClaimHandleInput,
} from "@/app/actions/profile";
import { MASCOT_IDS, Mascot, type MascotId } from "@/lib/mascots";

type Tone = ClaimHandleInput["pastelTone"];
const TONES: Tone[] = ["mint", "lilac", "sky", "peach", "butter", "blush"];

const TONE_CLASS: Record<Tone, string> = {
  mint: "bg-pastel-mint",
  lilac: "bg-pastel-lilac",
  sky: "bg-pastel-sky",
  peach: "bg-pastel-peach",
  butter: "bg-pastel-butter",
  blush: "bg-pastel-blush",
};

type Availability = "idle" | "checking" | "available" | "taken" | "invalid";

export function OnboardingForm() {
  const router = useRouter();
  const [handle, setHandle] = useState("");
  const [availability, setAvailability] = useState<Availability>("idle");
  const [mascotId, setMascotId] = useState<MascotId>("shard");
  const [tone, setTone] = useState<Tone>("mint");
  const [bio, setBio] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function onHandleBlur() {
    if (!handle) return setAvailability("idle");
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(handle)) return setAvailability("invalid");
    setAvailability("checking");
    const res = await checkHandleAvailable(handle);
    if (!res.ok) return setAvailability("invalid");
    setAvailability(res.data.available ? "available" : "taken");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await claimHandle({
        handle,
        displayName: null,
        bio: bio || null,
        mascotId,
        pastelTone: tone,
      });
      if (!res.ok) return setError(res.error);
      router.push(`/@${res.data.handle}`);
      router.refresh();
    });
  }

  const canSubmit = availability === "available" && !pending;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <Card tone={tone} elevation="md" padding="lg" className="flex items-center gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-md border-brut border-ink-900 bg-card shadow-brut-sm">
          <Mascot id={mascotId} width={56} height={56} />
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-ink-600">preview</p>
          <p className="font-display text-2xl tracking-display">
            {handle ? `@${handle}` : "@yourname"}
          </p>
          <p className="mt-1 text-xs text-ink-600">pick a handle + mascot to stack.</p>
        </div>
      </Card>

      <div>
        <label htmlFor="handle" className="mb-2 block font-display text-sm tracking-display">
          Handle
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-ink-400">
            @
          </span>
          <input
            id="handle"
            value={handle}
            maxLength={24}
            onChange={(e) => {
              setHandle(e.target.value);
              setAvailability("idle");
            }}
            onBlur={onHandleBlur}
            placeholder="yourname"
            autoComplete="off"
            spellCheck={false}
            className="h-12 w-full rounded-sm border-brut border-ink-900 bg-card pl-8 pr-3 font-sans text-base text-ink-900 outline-none focus:ring-4 focus:ring-pastel-sky"
          />
        </div>
        <p className="mt-2 font-mono text-xs">
          {availability === "idle" && <span className="text-ink-400">3–24 chars · letters, numbers, _</span>}
          {availability === "checking" && <span className="text-ink-400">checking…</span>}
          {availability === "available" && <span className="text-success">available</span>}
          {availability === "taken" && <span className="text-danger">taken — try another</span>}
          {availability === "invalid" && <span className="text-danger">letters, numbers, _ only</span>}
        </p>
      </div>

      <div>
        <p className="mb-2 font-display text-sm tracking-display">Mascot</p>
        <div className="grid grid-cols-6 gap-2">
          {MASCOT_IDS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMascotId(m)}
              className={`flex aspect-square items-center justify-center rounded-sm border-brut border-ink-900 bg-card transition-all duration-micro ease-squish ${
                mascotId === m ? "shadow-brut-sm -translate-x-0.5 -translate-y-0.5" : ""
              }`}
              aria-pressed={mascotId === m}
              aria-label={`mascot ${m}`}
            >
              <Mascot id={m} width={32} height={32} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 font-display text-sm tracking-display">Card tone</p>
        <div className="flex gap-2">
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`h-9 w-9 rounded-sm border-brut border-ink-900 ${TONE_CLASS[t]} ${
                tone === t ? "shadow-brut-sm -translate-x-0.5 -translate-y-0.5" : ""
              }`}
              aria-pressed={tone === t}
              aria-label={`tone ${t}`}
            />
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="bio" className="mb-2 block font-display text-sm tracking-display">
          Bio <span className="ml-1 font-mono text-xs text-ink-400">(optional · 140)</span>
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          maxLength={140}
          rows={3}
          className="w-full rounded-sm border-brut border-ink-900 bg-card p-3 font-sans text-base text-ink-900 outline-none focus:ring-4 focus:ring-pastel-sky"
          placeholder="here to stack."
        />
      </div>

      {error && (
        <Card tone="blush" elevation="sm" padding="sm">
          <p className="font-mono text-xs text-ink-900">{error.replace(/_/g, " ")}</p>
        </Card>
      )}

      <Button type="submit" size="lg" variant="primary" className="w-full" disabled={!canSubmit}>
        {pending ? "claiming…" : "claim handle"}
      </Button>
    </form>
  );
}
