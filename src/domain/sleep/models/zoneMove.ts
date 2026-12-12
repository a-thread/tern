import { minutesApart } from './clockTimes';

/** The phone's offset from UTC, and the day it last moved far; null if it never has. */
export type ZoneMove = { offset: number; movedOn: string | null };

/** The clocks changing by an hour barely moves anyone's nights. */
const SMALL_MOVE_MINUTES = 60;

/** `last` brought up to date with the phone's offset today. */
export function zoneMove(
  last: ZoneMove | null,
  offset: number,
  today: string,
): ZoneMove {
  if (!last) return { offset, movedOn: null };
  return minutesApart(last.offset, offset) > SMALL_MOVE_MINUTES
    ? { offset, movedOn: today }
    : last;
}
