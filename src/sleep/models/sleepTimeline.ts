import { addDays, parseDayKey } from '@shared/utils/date';

/** The timeline runs a whole day from 6 pm, so a night shift's sleep into the afternoon fits too. */
export class SleepTimeline {
  static readonly START_MINUTES = 18 * 60;
  static readonly LENGTH = 24 * 60;
  static readonly STEP = 5;
  /** How far the accessibility actions move a time. */
  static readonly NUDGE = 15;
  /** The shortest night the handles allow. */
  static readonly MIN_GAP = 30;
}

/** 6 pm the evening before `day`: where the night that ended on `day` starts on the line. */
const lineStart = (day: string) => {
  const d = parseDayKey(addDays(day, -1));
  d.setHours(18);
  return d;
};

/** Minutes after midnight as minutes along the timeline. */
export const toOffset = (clockMinutes: number) =>
  (clockMinutes - SleepTimeline.START_MINUTES + 24 * 60) % (24 * 60);

/** Minutes along the timeline as minutes after midnight. */
export const toClock = (offset: number) =>
  (SleepTimeline.START_MINUTES + offset) % (24 * 60);

/** Where a time sits on the line for the night that ended on `day`. */
export const offsetOf = (day: string, iso: string) =>
  Math.min(
    Math.max(
      Math.round((Date.parse(iso) - lineStart(day).getTime()) / 60_000),
      0,
    ),
    SleepTimeline.LENGTH,
  );

/** An offset on the night that ended on `day`, as ISO. */
export const isoAt = (day: string, offset: number) => {
  const d = lineStart(day);
  d.setMinutes(offset);
  return d.toISOString();
};

/** Keeps a dragged end on the line, on a 5-minute step, and at least 30 minutes from the other. */
export function clampEnd(
  offset: number,
  other: number,
  isBed: boolean,
): number {
  const snapped = Math.round(offset / SleepTimeline.STEP) * SleepTimeline.STEP;
  return isBed
    ? Math.max(0, Math.min(snapped, other - SleepTimeline.MIN_GAP))
    : Math.min(
        SleepTimeline.LENGTH,
        Math.max(snapped, other + SleepTimeline.MIN_GAP),
      );
}
