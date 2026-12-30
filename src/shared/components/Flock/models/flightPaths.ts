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

/** How one bird strays from its group's path. */
export interface Wingmate {
  /** How far ahead of the group's leader it flies, as a fraction of a lap. */
  lead: number;
  /** Its place beside the path, in points. */
  dx: number;
  dy: number;
  /** How far it rises and falls on its own, in points, and how many times a lap (a whole number). */
  bob: number;
  bobs: number;
}

/** Keyframes for one lap of the clock, ready for `Animated` interpolation. */
export interface Track {
  at: number[];
  x: number[];
  y: number[];
  /** Heading in degrees, 0 flying right and clockwise positive. It never jumps by a half turn. */
  angle: number[];
  /** Vertical scale: negative when flying left, so the bird stays belly down. It has its own keys. */
  rollAt: number[];
  roll: number[];
}

class Sampling {
  static readonly STEPS = 180;
  /** How close either side of the wrap a key may sit. */
  static readonly EPSILON = 1e-4;
  static readonly HEADING_STEP = 1e-3;
  /** How quickly a bird dips as it nears vertical, and how thin it gets before flipping. */
  static readonly ROLL_SHARPNESS = 3;
  static readonly THINNEST = 0.75;
}

/** A tall figure eight, like the terns' own route over the Atlantic. */
export function tallEight({ width, height }: Sky): FlightPath {
  return (p) => ({
    x: width * (0.5 + 0.36 * Math.sin(4 * Math.PI * p)),
    y: height * (0.5 + 0.36 * Math.sin(2 * Math.PI * p)),
  });
}

/** A wide figure eight low in the sky. */
export function wideEight({ width, height }: Sky): FlightPath {
  return (p) => ({
    x: width * (0.5 + 0.38 * Math.sin(2 * Math.PI * p)),
    y: height * (0.78 + 0.09 * Math.sin(4 * Math.PI * p)),
  });
}

/** Left to right with two loop-the-loops, starting and ending out of sight. */
export function loopTheLoop({ width, height }: Sky): FlightPath {
  const margin = width * 0.25;
  const reach = width * 0.16;
  // Flattened on a wide sky: a round loop would leave the top, and a narrower one wouldn't loop.
  const rise = Math.min(reach, height * 0.14);
  return (p) => {
    const turn = 4 * Math.PI * p;
    return {
      x: -margin + (width + 2 * margin) * p + reach * Math.sin(turn),
      y: height * 0.3 - rise * (1 - Math.cos(turn)),
    };
  };
}

const wrap = (n: number) => ((n % 1) + 1) % 1;

function heading(path: FlightPath, p: number): number {
  const a = path(p - Sampling.HEADING_STEP);
  const b = path(p + Sampling.HEADING_STEP);
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
}

/** Cuts from one side to the other: easing through zero would show the bird edge on. */
function flipKeys(at: number[], roll: number[]) {
  const keys = { rollAt: [at[0]], roll: [roll[0]] };
  for (let i = 1; i < at.length; i++) {
    const middle = (at[i - 1] + at[i]) / 2;
    // Keys either side of the path's own seam are already too close to cut between.
    if (roll[i] * roll[i - 1] < 0 && at[i] - at[i - 1] > 4 * Sampling.EPSILON) {
      keys.rollAt.push(middle - Sampling.EPSILON, middle);
      keys.roll.push(roll[i - 1], roll[i]);
    }
    keys.rollAt.push(at[i]);
    keys.roll.push(roll[i]);
  }
  return keys;
}

/** One lap for a bird that is `start` of the way round when the clock reads 0. */
export function sampleTrack(
  path: FlightPath,
  start: number,
  mate: Wingmate,
): Track {
  const offset = wrap(start + mate.lead);
  // The clock time at which this bird reaches the end of the path and starts again.
  const seam = 1 - offset;
  const grid = Array.from(
    { length: Sampling.STEPS + 1 },
    (_, i) => i / Sampling.STEPS,
  );
  // Keys hard against the seam, so a path that ends off screen jumps back instead of sweeping.
  const at =
    offset === 0
      ? grid
      : [
          ...grid.filter((u) => Math.abs(u - seam) > 2 * Sampling.EPSILON),
          seam - Sampling.EPSILON,
          seam,
        ].sort((a, b) => a - b);

  const track = { at, x: [], y: [], angle: [] } as Omit<
    Track,
    'rollAt' | 'roll'
  >;
  const roll: number[] = [];
  at.forEach((u, i) => {
    const p = u < seam ? u + offset : u - seam;
    const { x, y } = path(p);
    let angle = heading(path, p);
    if (i > 0) {
      const last = track.angle[i - 1];
      angle -= 360 * Math.round((angle - last) / 360);
    }
    const facing = Math.cos((angle * Math.PI) / 180);
    track.x.push(x + mate.dx);
    track.y.push(
      y + mate.dy + mate.bob * Math.sin(2 * Math.PI * mate.bobs * u + mate.dx),
    );
    track.angle.push(angle);
    const thickness = Math.max(
      Sampling.THINNEST,
      Math.min(1, Math.abs(facing) * Sampling.ROLL_SHARPNESS),
    );
    roll.push(facing < 0 ? -thickness : thickness);
  });
  return { ...track, ...flipKeys(at, roll) };
}
