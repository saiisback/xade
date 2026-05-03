/**
 * Week math. Sundays in UTC. Epoch is fixed so the same week index resolves
 * everywhere (server, cron, on-chain memo) regardless of when code is read.
 *
 * 2026-01-04 is a Sunday — picked as week 1 so the launch demo lines up with
 * the mocks ("week 17" lands on the first Sunday of May 2026).
 */
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const EPOCH_MS = Date.UTC(2026, 0, 4); // Jan is 0 in JS

export function weekIndexAt(ts: number): number {
  return Math.floor((ts - EPOCH_MS) / WEEK_MS) + 1;
}

export function currentWeekIndex(): number {
  return weekIndexAt(Date.now());
}

export function weekStartMs(index: number): number {
  return EPOCH_MS + (index - 1) * WEEK_MS;
}

export function weekEndMs(index: number): number {
  return weekStartMs(index + 1);
}

/** ms remaining in the given week, never negative. */
export function msUntilWeekEnd(index: number, now = Date.now()): number {
  return Math.max(0, weekEndMs(index) - now);
}
