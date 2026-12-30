import { loopTheLoop, paced, tallEight, wideEight } from './flightPaths';

const sky = { width: 400, height: 800 };
const wide = { width: 914, height: 411 };

/** Headings in radians along a path, each carrying on from the last. */
function headings(path: ReturnType<typeof tallEight>, steps = 400) {
  const out: number[] = [];
  for (let i = 0; i < steps; i++) {
    const a = path(i / steps);
    const b = path((i + 1) / steps);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const last = i > 0 ? out[i - 1] : angle;
    out.push(angle - 2 * Math.PI * Math.round((angle - last) / (2 * Math.PI)));
  }
  return out;
}

describe('flight paths', () => {
  it.each([tallEight, wideEight])('%p closes on itself', (make) => {
    const path = make(sky);
    expect(path(1).x).toBeCloseTo(path(0).x);
    expect(path(1).y).toBeCloseTo(path(0).y);
  });

  it.each([tallEight, wideEight])('%p crosses its own middle', (make) => {
    const path = make(sky);
    expect(path(0.5).x).toBeCloseTo(path(0).x);
    expect(path(0.5).y).toBeCloseTo(path(0).y);
  });

  it('starts and ends the loop-the-loop out of sight', () => {
    const path = loopTheLoop(sky);
    expect(path(0).x).toBeLessThan(0);
    expect(path(1).x).toBeGreaterThan(sky.width);
  });

  it.each([sky, wide])(
    'turns all the way over twice in the loop-the-loop, without leaving a %p sky',
    (size) => {
      const path = loopTheLoop(size);
      const angles = headings(path);
      expect(Math.abs(angles[angles.length - 1] - angles[0])).toBeCloseTo(
        4 * Math.PI,
        1,
      );
      for (let p = 0; p <= 1; p += 0.01) expect(path(p).y).toBeGreaterThan(20);
    },
  );
});

describe('paced', () => {
  const speed = (path: ReturnType<typeof tallEight>, u: number) => {
    const a = path(u - 1e-3);
    const b = path(u + 1e-3);
    return Math.hypot(b.x - a.x, b.y - a.y);
  };

  it('starts, ends and carries on where the path does', () => {
    const path = loopTheLoop(sky);
    const flown = paced(path);
    [0, 1, 1.01].forEach((u) =>
      expect(flown(u).y).toBeCloseTo(path(Math.floor(u)).y, 0),
    );
    expect(flown(0).x).toBeCloseTo(path(0).x);
    expect(flown(1).x).toBeCloseTo(path(1).x);
    expect(flown(1.01).x).toBeGreaterThan(path(1).x);
  });

  it('dives faster than it climbs', () => {
    const drop = paced((p) => ({ x: 0, y: 200 * Math.sin(2 * Math.PI * p) }));
    const down = Array.from({ length: 100 }, (_, i) => drop(i / 100)).filter(
      (_, i, all) => all[(i + 1) % 100].y > all[i].y,
    );
    expect(down.length).toBeLessThan(45);
  });

  it('flies level at a steady speed, however the path is written', () => {
    const uneven = paced((p) => ({ x: 400 * p * p + 100 * p, y: 0 }));
    expect(speed(uneven, 0.2)).toBeCloseTo(speed(uneven, 0.8), 1);
  });

  it('slows for a tight turn', () => {
    const hairpin = paced((p) => ({
      x: 300 * Math.sin(2 * Math.PI * p),
      y: 10 * Math.cos(2 * Math.PI * p),
    }));
    expect(speed(hairpin, 0.25)).toBeLessThan(speed(hairpin, 0) / 2);
  });
});
