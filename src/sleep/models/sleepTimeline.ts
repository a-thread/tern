import { timeAround } from '../../domain/sleep/models/sleepNight';

/** The timeline runs from 6 pm to noon: every usual night, and most night shifts' ends. */
export class SleepTimeline {
  static readonly START_MINUTES = 18 * 60;
  static readonly LENGTH = 18 * 60;
  static readonly STEP = 5;
  /** How far the accessibility actions move a time. */
  static readonly NUDGE = 15;
  /** The shortest night the handles allow. */
  static readonly MIN_GAP = 30;
}

/** Minutes after midnight as minutes along the timeline. */
export const toOffset = (clockMinutes: number) =>
  Math.min(
    (clockMinutes - SleepTimeline.START_MINUTES + 24 * 60) % (24 * 60),
    SleepTimeline.LENGTH,
  );

/** Minutes along the timeline as minutes after midnight. */
export const toClock = (offset: number) =>
  (SleepTimeline.START_MINUTES + offset) % (24 * 60);

export const offsetOf = (iso: string) => {
  const d = new Date(iso);
  return toOffset(d.getHours() * 60 + d.getMinutes());
};

/** An offset on the night that ended on `day`, as ISO. */
export const isoAt = (day: string, offset: number) =>
  timeAround(day, toClock(offset));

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
