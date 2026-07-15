// Demo-tuned schedule: short delays so retries are observable in a terminal session.
// Swap these for hours/days once this moves off an in-memory store.
export const BASE_DELAY_MS = 2000;
export const MAX_DELAY_MS = 30000;
export const MAX_ATTEMPTS = 5;

export function computeBackoffMs(attemptCount: number): number {
  const exponential = BASE_DELAY_MS * Math.pow(2, attemptCount - 1);
  const capped = Math.min(exponential, MAX_DELAY_MS);
  const jitter = capped * 0.2 * Math.random();
  return Math.round(capped + jitter);
}
