import {
  loopTheLoop,
  sampleTrack,
  tallEight,
  wideEight,
  type Wingmate,
} from './flightPaths';

const sky = { width: 400, height: 800 };
const leader: Wingmate = { lead: 0, dx: 0, dy: 0, bob: 0, bobs: 1 };

const steps = (values: number[]) =>
  values.slice(1).map((v, i) => Math.abs(v - values[i]));

/** What `Animated` shows at clock time `u`. */
function valueAt(at: number[], values: number[], u: number) {
  const i = Math.max(
    1,
    at.findIndex((key) => key >= u),
  );
  const k = (u - at[i - 1]) / (at[i] - at[i - 1]);
  return values[i - 1] + (values[i] - values[i - 1]) * k;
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

  it.each([sky, { width: 914, height: 411 }])(
    'turns all the way over twice in the loop-the-loop, without leaving a %p sky',
    (size) => {
      const { angle, y } = sampleTrack(loopTheLoop(size), 0, leader);
      expect(Math.abs(angle[angle.length - 1] - angle[0])).toBeCloseTo(720, 0);
      expect(Math.min(...y)).toBeGreaterThanOrEqual(0);
    },
  );
});

describe('sampleTrack', () => {
  it.each([tallEight, wideEight, loopTheLoop])(
    '%p gives keys that always move forward and never spin the long way round',
    (make) => {
      const { at, angle } = sampleTrack(make(sky), 0.3, leader);
      expect(at[0]).toBe(0);
      expect(at[at.length - 1]).toBe(1);
      expect(at.every((u, i) => i === 0 || u > at[i - 1])).toBe(true);
      expect(Math.max(...steps(angle))).toBeLessThan(45);
    },
  );

  it('stays belly down whichever way it flies', () => {
    const { at, x, rollAt, roll } = sampleTrack(wideEight(sky), 0, leader);
    x.slice(1).forEach((next, i) => {
      const facing = valueAt(rollAt, roll, (at[i] + at[i + 1]) / 2);
      if (Math.abs(facing) === 1) expect(Math.sign(next - x[i])).toBe(facing);
    });
    expect(roll).toContain(-1);
    expect(roll).toContain(1);
  });

  it.each([tallEight, wideEight, loopTheLoop])(
    '%p never thins a bird to a sliver as it turns around',
    (make) => {
      const { rollAt, roll } = sampleTrack(make(sky), 0.3, leader);
      // Every frame of a lap, but for the instant of the flip itself.
      const flat = Array.from({ length: 2000 }, (_, i) => i / 1999).filter(
        (u) => Math.abs(valueAt(rollAt, roll, u)) < 0.7,
      );
      expect(flat.length).toBeLessThanOrEqual(2);
    },
  );

  it('jumps back off screen at the end of a lap, without sweeping across', () => {
    const { at, x } = sampleTrack(loopTheLoop(sky), 0.25, leader);
    const jump = steps(x).findIndex((d) => d > sky.width);
    expect(at[jump + 1] - at[jump]).toBeLessThan(0.001);
    expect(at[jump + 1]).toBeCloseTo(0.75);
  });

  it('ends a lap where it began', () => {
    const track = sampleTrack(tallEight(sky), 0.4, { ...leader, bob: 6 });
    expect(track.x[track.x.length - 1]).toBeCloseTo(track.x[0]);
    expect(track.y[track.y.length - 1]).toBeCloseTo(track.y[0]);
  });

  it('puts a wingmate ahead of its leader and off to the side', () => {
    const path = tallEight(sky);
    const { x, y } = sampleTrack(path, 0.1, {
      ...leader,
      lead: 0.05,
      dx: 10,
      dy: -4,
    });
    expect(x[0]).toBeCloseTo(path(0.15).x + 10);
    expect(y[0]).toBeCloseTo(path(0.15).y - 4);
  });
});
