"use client";

import { useCallback, useRef, useState } from "react";
import { submitScore, type SubmitScoreResult } from "@/app/actions/scores";

export type SubmissionStatus =
  | { status: "idle" }
  | { status: "submitting" }
  | {
      status: "logged";
      result: Extract<SubmitScoreResult, { ok: true }>;
    }
  | { status: "error"; reason: string };

/**
 * Wraps the submitScore server action. Generates a per-run nonce so retries
 * (network blips, double-fire from React strict mode) collapse server-side.
 *
 * Reset between runs by calling `reset()` on Play Again.
 */
export function useScoreSubmission(gameSlug: string) {
  const [state, setState] = useState<SubmissionStatus>({ status: "idle" });
  const submittedRef = useRef(false);

  const submit = useCallback(
    async (score: number, durationMs: number) => {
      if (submittedRef.current) return;
      submittedRef.current = true;

      setState({ status: "submitting" });
      try {
        const clientNonce =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

        const res = await submitScore({
          gameSlug,
          score: Math.max(0, Math.floor(score)),
          durationMs: Math.max(1, Math.floor(durationMs)),
          clientNonce,
        });
        if (res.ok) setState({ status: "logged", result: res });
        else setState({ status: "error", reason: res.error });
      } catch (err) {
        setState({
          status: "error",
          reason: err instanceof Error ? err.message : "submission_failed",
        });
      }
    },
    [gameSlug],
  );

  const reset = useCallback(() => {
    submittedRef.current = false;
    setState({ status: "idle" });
  }, []);

  return { state, submit, reset };
}
