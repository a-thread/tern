import type { Keys } from '../../BirdArt/models/steps';
import { ribbon, type FlightPath } from './flightPaths';
import { sampleTrack, type Wingmate } from './flightTrack';

const sky = { width: 400, height: 800 };
const looping = ribbon({ height: 0.34, swell: 0.065, loop: 0.075 }, sky);
const straight = ribbon({ height: 0.18, swell: 0.03, loop: 0 }, sky);
const leader: Wingmate = {
  lead: 0,
  dx: 0,
  dy: 0,
  bob: 0,
  bobs: 1,
  speed: 2,
};
const fly = (path: FlightPath, start = 0, mate = leader) =>
  sampleTrack({ path, lapMs: 10000, start }, mate);

const steps = (values: number[]) =>
  values.slice(1).map((v, i) => Math.abs(v - values[i]));

/** What `Animated` shows at clock time `u`. */
function valueAt({ at, values }: Keys, u: number) {
  const i = Math.max(
    1,
    at.findIndex((key) => key >= u),
  );
  const k = (u - at[i - 1]) / (at[i] - at[i - 1]);
  return values[i - 1] + (values[i] - values[i - 1]) * k;
}

describe('sampleTrack', () => {
  it.each([
    ['looping', looping],
    ['straight', straight],
  ])(
    'a %s ribbon gives keys that always move forward and never spin the long way round',
    (_, path) => {
      const track = fly(path, 0.3);
      [track.at, track.frame.at, track.side.at].forEach((at) => {
        expect(at[0]).toBe(0);
        expect(at[at.length - 1]).toBe(1);
        expect(at.every((u, i) => i === 0 || u > at[i - 1])).toBe(true);
      });
      expect(Math.max(...steps(track.angle))).toBeLessThan(45);
    },
  );

  it('stays belly down whichever way it flies', () => {
    const { at, x, side } = fly(looping);
    x.slice(1).forEach((next, i) => {
      const facing = valueAt(side, (at[i] + at[i + 1]) / 2);
      // Barely sideways right at a turn, and a whole sky at once when it jumps back.
      const moved = Math.abs(next - x[i]);
      if (moved > 1 && moved < sky.width)
        expect(Math.sign(next - x[i])).toBe(facing);
    });
    expect(side.values).toContain(-1);
    expect(side.values).toContain(1);
  });

  it('shows only whole frames and never a bird half rolled over', () => {
    const { frame, side } = fly(looping, 0.3);
    for (let ms = 0; ms < 10000; ms += 1000 / 60) {
      expect(valueAt(frame, ms / 10000) % 1).toBeCloseTo(0);
      expect(Math.abs(valueAt(side, ms / 10000))).toBeCloseTo(1);
    }
  });

  it('jumps back off screen at the end of a lap, without sweeping across', () => {
    const { at, x } = fly(looping, 0.25);
    const jump = steps(x).findIndex((d) => d > sky.width);
    expect(at[jump + 1] - at[jump]).toBeLessThan(0.001);
    expect(at[jump + 1]).toBeCloseTo(0.75);
  });

  it('ends a lap where it began', () => {
    const track = fly(looping, 0.4, { ...leader, bob: 6 });
    expect(track.x[track.x.length - 1]).toBeCloseTo(track.x[0]);
    expect(track.y[track.y.length - 1]).toBeCloseTo(track.y[0]);
  });

  it('puts a wingmate ahead of its leader and off to the side', () => {
    const path = looping;
    const ahead = fly(path, 0.15);
    const mate = fly(path, 0.1, { ...leader, lead: 0.05, dx: 10, dy: -4 });
    expect(mate.x[0]).toBeCloseTo(ahead.x[0] + 10);
    expect(mate.y[0]).toBeCloseTo(ahead.y[0] - 4);
  });
});
