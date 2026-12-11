import { parseDayKey } from '@shared/utils/date';

/** A line around one night: from six hours before its bedtime, a day long, so any schedule fits. */
export class SleepTimeline {
  static readonly LEAD = 6 * 60;
  static readonly LENGTH = 24 * 60;
  static readonly STEP = 5;
  /** How far the accessibility actions move a time. */
  static readonly NUDGE = 15;
  /** The shortest night the handles allow. */
  static readonly MIN_GAP = 30;
}

const MINUTE = 60_000;

/** The line's start for a night going to bed at `bedAt`: on the hour, `LEAD` before. */
export function lineStartFor(bedAt: string): Date {
  const d = new Date(Date.parse(bedAt) - SleepTimeline.LEAD * MINUTE);
  d.setMinutes(0, 0, 0);
  return d;
}

/** Where a time sits on the line. */
export const offsetOf = (start: Date, iso: string) =>
  Math.min(
    Math.max(Math.round((Date.parse(iso) - start.getTime()) / MINUTE), 0),
    SleepTimeline.LENGTH,
  );

/** An offset on the line, as ISO. */
export const isoAt = (start: Date, offset: number) =>
  new Date(start.getTime() + offset * MINUTE).toISOString();

/** An offset on the line as minutes after midnight, for its label. */
export const clockAt = (start: Date, offset: number) => {
  const d = new Date(start.getTime() + offset * MINUTE);
  return d.getHours() * 60 + d.getMinutes();
};

/** A night ending on `day` at the usual wake time, as long as the usual night. */
export function usualNight(day: string, bedClock: number, wakeClock: number) {
  const wake = parseDayKey(day);
  wake.setMinutes(wakeClock);
  const length = (wakeClock - bedClock + 24 * 60) % (24 * 60) || 8 * 60;
  return {
    bedAt: new Date(wake.getTime() - length * MINUTE).toISOString(),
    wakeAt: wake.toISOString(),
  };
}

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
