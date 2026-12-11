import { clampEnd, isoAt, offsetOf, toClock, toOffset } from './sleepTimeline';

describe('the sleep timeline', () => {
  it('runs a whole day from 6 pm', () => {
    expect(toOffset(18 * 60)).toBe(0);
    expect(toOffset(23 * 60)).toBe(5 * 60);
    expect(toOffset(7 * 60)).toBe(13 * 60);
    expect(toOffset(15 * 60 + 30)).toBe(21 * 60 + 30);
    expect(toClock(13 * 60)).toBe(7 * 60);
  });

  it('places times on the night that ended on the day, both ways', () => {
    const bed = isoAt('2026-12-10', 5 * 60);
    expect(bed).toBe(new Date(2026, 11, 9, 23, 0).toISOString());
    expect(offsetOf('2026-12-10', bed)).toBe(5 * 60);
    expect(isoAt('2026-12-10', 13 * 60)).toBe(
      new Date(2026, 11, 10, 7, 0).toISOString(),
    );
  });

  it('keeps a night shift’s afternoon wake time', () => {
    const wake = new Date(2026, 11, 10, 15, 30).toISOString();
    const offset = offsetOf('2026-12-10', wake);
    expect(offset).toBe(21 * 60 + 30);
    expect(isoAt('2026-12-10', offset)).toBe(wake);
  });

  it('snaps to 5 minutes and keeps the ends at least 30 minutes apart', () => {
    expect(clampEnd(302, 900, true)).toBe(300);
    expect(clampEnd(890, 900, true)).toBe(870);
    expect(clampEnd(-40, 900, true)).toBe(0);
    expect(clampEnd(310, 300, false)).toBe(330);
    expect(clampEnd(2000, 300, false)).toBe(24 * 60);
  });
});
