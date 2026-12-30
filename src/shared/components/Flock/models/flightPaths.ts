/** A point in the sky, in points from its top left. */
export interface Point {
  x: number;
  y: number;
}

/** Where a bird is at `p`, the fraction (0–1) of one lap. It must also answer just outside 0–1. */
export type FlightPath = (p: number) => Point;

export interface Sky {
  width: number;
  height: number;
}

/** A tall figure eight, like the terns' own route over the Atlantic. */
export function tallEight({ width, height }: Sky): FlightPath {
  // Kept in from the ends of a wide sky, where the turns would be hairpins.
  const reach = Math.min(width * 0.36, height * 0.6);
  return (p) => ({
    x: width * 0.5 + reach * Math.sin(4 * Math.PI * p),
    y: height * (0.5 + 0.36 * Math.sin(2 * Math.PI * p)),
  });
}

/** A wide figure eight low in the sky. */
export function wideEight({ width, height }: Sky): FlightPath {
  return (p) => ({
    x: width * (0.5 + 0.36 * Math.sin(2 * Math.PI * p)),
    y: height * (0.78 + 0.09 * Math.sin(4 * Math.PI * p)),
  });
}

class Loops {
  /** Where across the sky each loop-the-loop sits. */
  static readonly CENTRES = [0.25, 0.75];
  /** How far a loop swings out either side, as a share of the sky's width. */
  static readonly REACH = 0.19;
  /** The share of the way across spent in each loop, for one that size. */
  static readonly SPAN = 0.35;
}

/** Eases from 0 to 1. */
const ease = (t: number) => {
  const part = Math.min(1, Math.max(0, t));
  return part * part * (3 - 2 * part);
};

/** Left to right with two loop-the-loops, starting and ending out of sight. */
export function loopTheLoop({ width, height }: Sky): FlightPath {
  const margin = width * 0.2;
  const across = width + 2 * margin;
  // Kept low on a wide sky, where a round loop would leave the top.
  const rise = Math.min(width * Loops.REACH, height * 0.125);
  const reach = Math.min(width * Loops.REACH, rise * 1.5);
  const span = (Loops.SPAN * reach) / (width * Loops.REACH);
  return (p) => {
    const x = -margin + across * p;
    const turned = Loops.CENTRES.reduce((sum, centre) => {
      const from = (margin + centre * width) / across - span / 2;
      return sum + ease((p - from) / span);
    }, 0);
    const turn = 2 * Math.PI * turned;
    return {
      x: x + reach * Math.sin(turn),
      y: height * 0.33 - rise * (1 - Math.cos(turn)),
    };
  };
}

/** Straight over from left to right on a long, shallow wave, high and far off. */
export function passOver({ width, height }: Sky): FlightPath {
  const margin = width * 0.2;
  return (p) => ({
    x: -margin + (width + 2 * margin) * p,
    y: height * (0.11 - 0.03 * p + 0.01 * Math.sin(4 * Math.PI * p)),
  });
}

class Pace {
  static readonly STEPS = 400;
  /** How much faster than level a bird flies straight down, and slower straight up. */
  static readonly DIVE = 0.35;
  /** How sharply a bird slows to turn: in a turn of this radius, in points, to half its speed. */
  static readonly TURNING = 15;
}

/** The same path flown at a bird's pace: quicker diving, slower climbing and slower in tight turns. */
export function paced(path: FlightPath): FlightPath {
  const elapsed = [0];
  const leg = (i: number) => {
    const a = path((i - 1) / Pace.STEPS);
    const b = path(i / Pace.STEPS);
    return { x: b.x - a.x, y: b.y - a.y };
  };
  let last = leg(0);
  for (let i = 1; i <= Pace.STEPS; i++) {
    const next = leg(i);
    const length = Math.hypot(next.x, next.y);
    const turned = Math.atan2(
      last.x * next.y - last.y * next.x,
      last.x * next.x + last.y * next.y,
    );
    const effort = length + Pace.TURNING * Math.abs(turned);
    elapsed.push(elapsed[i - 1] + effort / (1 + (Pace.DIVE * next.y) / length));
    last = next;
  }
  const lap = elapsed[Pace.STEPS];
  return (u) => {
    const laps = Math.floor(u);
    const time = (u - laps) * lap;
    const i = lastAtOrBefore(elapsed, time);
    const part = (time - elapsed[i]) / (elapsed[i + 1] - elapsed[i]);
    return path(laps + (i + part) / Pace.STEPS);
  };
}

/** The index of the last of the rising `values` that isn't past `limit`, leaving one after it. */
function lastAtOrBefore(values: number[], limit: number): number {
  let low = 0;
  let high = values.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (values[middle] <= limit) low = middle;
    else high = middle;
  }
  return low;
}
