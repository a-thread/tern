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

/** Where a ribbon of birds runs, its heights and reaches as shares of the sky. */
export interface Ribbon {
  height: number;
  swell: number;
  /** The radius of the loop-the-loop halfway across. 0 flies straight by. */
  loop: number;
}

class Ribbons {
  /** How far out of sight each end is, as a share of the sky's width. */
  static readonly MARGIN = 0.2;
  static readonly WAVES = 1.1;
  static readonly PHASE = 0.6;
  /** The stretch of the way across spent in a full-sized loop. */
  static readonly LOOP_SPAN = 0.28;
  /** The widest a loop gets as a share of the width, so a wide sky doesn't stretch it. */
  static readonly LOOP_WIDTH = 0.16;
}

/** Eases from 0 to 1. */
const ease = (t: number) => {
  const part = Math.min(1, Math.max(0, t));
  return part * part * (3 - 2 * part);
};

/** A long wave from left to right, starting and ending out of sight. */
export function ribbon(
  { height: level, swell, loop }: Ribbon,
  { width, height }: Sky,
): FlightPath {
  const margin = width * Ribbons.MARGIN;
  const radius = Math.min(width * Ribbons.LOOP_WIDTH, height * loop);
  // A smaller loop takes less of the way across, or it flattens into a wiggle.
  const span =
    (Ribbons.LOOP_SPAN * radius) / (width * Ribbons.LOOP_WIDTH) ||
    Ribbons.LOOP_SPAN;
  return (p) => {
    const turn = 2 * Math.PI * ease((p - 0.5) / span + 0.5);
    const wave = Math.sin(2 * Math.PI * Ribbons.WAVES * p + Ribbons.PHASE);
    return {
      x: -margin + (width + 2 * margin) * p + radius * Math.sin(turn),
      y: height * (level + swell * wave) - radius * (1 - Math.cos(turn)),
    };
  };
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
