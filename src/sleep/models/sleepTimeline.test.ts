import { clampEnd, isoAt, offsetOf, toClock, toOffset } from './sleepTimeline';

describe('the sleep timeline', () => {
  it('runs from 6 pm to noon', () => {
    expect(toOffset(18 * 60)).toBe(0);
    expect(toOffset(23 * 60)).toBe(5 * 60);
    expect(toOffset(7 * 60)).toBe(13 * 60);
    expect(toOffset(15 * 60)).toBe(18 * 60); // past noon stops at the end
    expect(toClock(13 * 60)).toBe(7 * 60);
  });

  it('puts an evening on the day before and a morning on the day', () => {
    const bed = isoAt('2026-12-10', 5 * 60);
    expect(bed).toBe(new Date(2026, 11, 9, 23, 0).toISOString());
    expect(offsetOf(bed)).toBe(5 * 60);
    expect(isoAt('2026-12-10', 13 * 60)).toBe(
      new Date(2026, 11, 10, 7, 0).toISOString(),
    );
  });

  it('snaps to 5 minutes and keeps the ends at least 30 minutes apart', () => {
    expect(clampEnd(302, 900, true)).toBe(300);
    expect(clampEnd(890, 900, true)).toBe(870);
    expect(clampEnd(-40, 900, true)).toBe(0);
    expect(clampEnd(310, 300, false)).toBe(330);
    expect(clampEnd(2000, 300, false)).toBe(18 * 60);
  });
});
