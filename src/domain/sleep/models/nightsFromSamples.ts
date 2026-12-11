import { dayKey } from '@shared/utils/date';
import { SleepStages, type SleepSample } from './sleepSample';
import { SleepLimits, type SleepNight, type SleepSource } from './sleepNight';

/** A whole sleep from one source: its samples merged across short gaps. */
type Session = {
  source: string;
  bedAt: string;
  wakeAt: string;
  asleepMinutes: number;
  staged: boolean;
  /** Recorded sleep itself, not only time in bed. */
  measured: boolean;
};

/** Total minutes covered by `samples`, counting overlaps once. */
function coveredMinutes(samples: readonly SleepSample[]): number {
  const spans = samples
    .map((s) => [Date.parse(s.start), Date.parse(s.end)] as const)
    .filter(([a, b]) => b > a)
    .sort((x, y) => x[0] - y[0]);
  let total = 0;
  let end = -Infinity;
  for (const [a, b] of spans) {
    if (b <= end) continue;
    total += b - Math.max(a, end);
    end = b;
  }
  return Math.round(total / 60_000);
}

function sessionsOf(source: string, samples: SleepSample[]): Session[] {
  const sorted = [...samples].sort((a, b) => a.start.localeCompare(b.start));
  const groups: SleepSample[][] = [];
  let groupEnd = -Infinity;
  for (const s of sorted) {
    const start = Date.parse(s.start);
    if (start - groupEnd > SleepLimits.GAP_MINUTES * 60_000 || !groups.length)
      groups.push([]);
    groups[groups.length - 1].push(s);
    groupEnd = Math.max(groupEnd, Date.parse(s.end));
  }
  return groups.map((group) => {
    const asleep = group.filter((s) => SleepStages.ASLEEP.includes(s.stage));
    // Some trackers only write "in bed"; then that's the best measure there is.
    const counted = asleep.length ? asleep : group;
    const starts = group.map((s) => s.start).sort();
    const ends = group.map((s) => s.end).sort();
    return {
      source,
      bedAt: starts[0],
      wakeAt: ends[ends.length - 1],
      asleepMinutes: coveredMinutes(counted),
      staged: group.some((s) => SleepStages.STAGED.includes(s.stage)),
      measured: asleep.length > 0,
    };
  });
}

/**
 * Each day's night from the health app's samples. The night is the longest sleep that ended on that
 * day, so night shifts work and naps are left out. When several sources recorded it (a ring and a
 * watch), one is used, never added together: the one with stages, else one that recorded sleep
 * rather than only time in bed, else the one with most sleep.
 */
export function nightsFromSamples(
  samples: readonly SleepSample[],
  source: SleepSource,
): Record<string, SleepNight> {
  const bySource = new Map<string, SleepSample[]>();
  for (const s of samples) {
    if (!bySource.has(s.source)) bySource.set(s.source, []);
    bySource.get(s.source)?.push(s);
  }
  const best = new Map<string, Session>();
  const better = (a: Session, b: Session) =>
    a.staged !== b.staged
      ? a.staged
      : a.measured !== b.measured
        ? a.measured
        : a.asleepMinutes > b.asleepMinutes;
  for (const [name, list] of bySource) {
    // Each source's own night first (its longest), then the best source.
    const longest = new Map<string, Session>();
    for (const session of sessionsOf(name, list)) {
      const day = dayKey(new Date(session.wakeAt));
      const held = longest.get(day);
      if (!held || session.asleepMinutes > held.asleepMinutes)
        longest.set(day, session);
    }
    for (const [day, session] of longest) {
      const held = best.get(day);
      if (!held || better(session, held)) best.set(day, session);
    }
  }
  const out: Record<string, SleepNight> = {};
  for (const [day, s] of best) {
    if (s.asleepMinutes <= 0) continue;
    out[day] = {
      day,
      times: {
        bedAt: s.bedAt,
        wakeAt: s.wakeAt,
        asleepMinutes: s.asleepMinutes,
      },
      rating: null,
      source,
    };
  }
  return out;
}
