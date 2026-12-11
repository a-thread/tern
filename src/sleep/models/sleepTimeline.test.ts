import {
  clampEnd,
  isoAt,
  offsetOf,
  toClock,
  usualOffsets,
} from './sleepTimeline';

const at = (day: number, h: number, m = 0) =>
  new Date(2026, 11, day, h, m).toISOString();

describe('the sleep timeline', () => {
  it('runs from noon the day before to 6 pm on the day', () => {
    expect(offsetOf('2026-12-10', at(9, 12))).toBe(0);
    expect(offsetOf('2026-12-10', at(10, 18))).toBe(30 * 60);
    expect(toClock(11 * 60)).toBe(23 * 60);
  });

  it('places times on the night that ended on the day, both ways', () => {
    for (const time of [at(9, 23), at(10, 7), at(9, 17), at(10, 15, 30)]) {
      expect(isoAt('2026-12-10', offsetOf('2026-12-10', time))).toBe(time);
    }
  });

  it('turns usual times into a night, evening shifts and night shifts too', () => {
    expect(usualOffsets(23 * 60, 7 * 60)).toEqual({ bed: 660, wake: 1140 });
    expect(usualOffsets(17 * 60, 60)).toEqual({ bed: 300, wake: 780 });
    expect(usualOffsets(8 * 60, 15 * 60 + 30)).toEqual({
      bed: 1200,
      wake: 1650,
    });
  });

  it('snaps to 5 minutes and keeps the ends at least 30 minutes apart', () => {
    expect(clampEnd(302, 900, true)).toBe(300);
    expect(clampEnd(890, 900, true)).toBe(870);
    expect(clampEnd(-40, 900, true)).toBe(0);
    expect(clampEnd(310, 300, false)).toBe(330);
    expect(clampEnd(9000, 300, false)).toBe(30 * 60);
  });
});
