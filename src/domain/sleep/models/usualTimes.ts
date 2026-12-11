import type { SleepNight } from './sleepNight';

/** Minutes after midnight on the phone's clock. */
const clockMinutes = (iso: string) => {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]
    : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
};

/** Usual bedtime and wake time (minutes after midnight) over the last 14 nights with times; null with fewer than 3. */
export function usualTimes(
  nights: readonly SleepNight[],
): { bedMinutes: number; wakeMinutes: number; nights: number } | null {
  const timed = nights
    .filter((n) => n.times)
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(-14);
  if (timed.length < 3) return null;
  // Bedtimes either side of midnight: count the small hours as the night before's late evening.
  const beds = timed.map((n) => {
    const m = clockMinutes(n.times!.bedAt);
    return m < 12 * 60 ? m + 24 * 60 : m;
  });
  const wakes = timed.map((n) => clockMinutes(n.times!.wakeAt));
  return {
    bedMinutes: median(beds) % (24 * 60),
    wakeMinutes: median(wakes),
    nights: timed.length,
  };
}
