import {
  type LedgerEvent,
  WaypointSource,
} from '@/domain/waypoints/models/waypoint';

export class ReviewAsk {
  // The store never says how someone answered, so a "no" and no sheet wait alike.
  static readonly WAIT_MS = 365 * 24 * 60 * 60 * 1000;
}

/** Awards carry only a day, so any weigh-in on the latest one counts as just now. */
export function weighedInLately(events: readonly LedgerEvent[]): boolean {
  const latestDay = events.reduce((d, e) => (e.day > d ? e.day : d), '');
  return events.some(
    (e) => e.day === latestDay && e.source === WaypointSource.Weight,
  );
}

/** A date ahead of the clock was saved while the clock was wrong, so it doesn't count. */
export function stillWaiting(lastAsked: string | null, now: number): boolean {
  if (lastAsked === null) return false;
  const since = now - Number(lastAsked);
  return since >= 0 && since < ReviewAsk.WAIT_MS;
}
