import { arcFor, LEAP_INPUT, leapPath } from './leapPath';

describe('leapPath', () => {
  it('starts at the launch, ends on the friend and bows above both', () => {
    const { xs, ys } = leapPath(80, -120, 50);
    const last = LEAP_INPUT.length - 1;
    expect(xs[0]).toBeCloseTo(0);
    expect(ys[0]).toBeCloseTo(0);
    expect(xs[last]).toBeCloseTo(80);
    expect(ys[last]).toBeCloseTo(-120);
    expect(Math.min(...ys)).toBeLessThan(-120);
  });

  it('still dives into the end when it climbs from far below', () => {
    const dy = -700;
    const { turns } = leapPath(120, dy, arcFor(dy));
    expect(parseFloat(turns[turns.length - 1])).toBeGreaterThan(0);
  });

  it('noses up as it leaves and down as it lands, whichever way it travels', () => {
    for (const dx of [60, -60]) {
      const { turns } = leapPath(dx, -100, 50);
      const deg = turns.map(parseFloat);
      const up = dx > 0 ? deg[0] < 0 : deg[0] > 0;
      const down = dx > 0 ? deg[deg.length - 1] > 0 : deg[deg.length - 1] < 0;
      expect(up && down).toBe(true);
    }
  });
});
