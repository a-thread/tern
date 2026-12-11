import {
  clampEnd,
  clockAt,
  isoAt,
  lineStartFor,
  offsetOf,
  usualNight,
} from './sleepTimeline';

const at = (day: number, h: number, m = 0) =>
  new Date(2026, 11, day, h, m).toISOString();

describe('the sleep timeline', () => {
  it('starts on the hour, six hours before bedtime', () => {
    expect(lineStartFor(at(9, 23, 40)).toISOString()).toBe(at(9, 17));
  });

  it('fits any schedule both ways: usual, evening, night shift, day sleeper', () => {
    const nights: [string, string][] = [
      [at(9, 23), at(10, 7)],
      [at(9, 17), at(10, 1)],
      [at(10, 8), at(10, 15, 30)],
      [at(10, 13), at(10, 21)],
    ];
    for (const [bed, wake] of nights) {
      const start = lineStartFor(bed);
      expect(isoAt(start, offsetOf(start, bed))).toBe(bed);
      expect(isoAt(start, offsetOf(start, wake))).toBe(wake);
    }
  });

  it('labels an offset with its clock time', () => {
    const start = lineStartFor(at(9, 23));
    expect(clockAt(start, offsetOf(start, at(10, 7)))).toBe(7 * 60);
  });

  it('builds a usual night ending on the day, whatever the hours', () => {
    expect(usualNight('2026-12-10', 23 * 60, 7 * 60)).toEqual({
      bedAt: at(9, 23),
      wakeAt: at(10, 7),
    });
    expect(usualNight('2026-12-10', 13 * 60, 21 * 60)).toEqual({
      bedAt: at(10, 13),
      wakeAt: at(10, 21),
    });
  });

  it('snaps to 5 minutes and keeps the ends at least 30 minutes apart', () => {
    expect(clampEnd(302, 900, true)).toBe(300);
    expect(clampEnd(890, 900, true)).toBe(870);
    expect(clampEnd(-40, 900, true)).toBe(0);
    expect(clampEnd(310, 300, false)).toBe(330);
    expect(clampEnd(9000, 300, false)).toBe(24 * 60);
  });
});
