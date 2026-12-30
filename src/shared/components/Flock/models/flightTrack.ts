import { stepKeys, type Keys } from '../../BirdArt/models/steps';
import type { FlightPath, Point } from './flightPaths';
import { planWings } from './wingPlan';

/** How one bird strays from its group's path. */
export interface Wingmate {
  /** How far ahead of the group's last bird it flies, as a fraction of a lap. */
  lead: number;
  /** Its place beside the path, in points. */
  dx: number;
  dy: number;
  /** How far it rises and falls on its own, in points, and how many times a lap (a whole number). */
  bob: number;
  bobs: number;
  /** Wingbeat speed: 1 is the sprite's own. Neighbours differ, so they don't flap in step. */
  speed: number;
}

export interface Flight {
  /** Flown as given, so pace it first. */
  path: FlightPath;
  /** Time for one lap, in ms. */
  lapMs: number;
  /** How far round the group is when it first appears. */
  start: number;
}

/** Keyframes for one lap of the clock, ready for `Animated` interpolation. */
export interface Track {
  at: number[];
  x: number[];
  y: number[];
  /** Heading in degrees, 0 flying right and clockwise positive. It never jumps by a half turn. */
  angle: number[];
  /** The sprite frame showing. */
  frame: Keys;
  /** Vertical scale: -1 when flying left, so the bird stays belly down. */
  side: Keys;
}

class Sampling {
  static readonly STEPS = 240;
  /** How close either side of the wrap a key may sit. */
  static readonly EPSILON = 1e-4;
  static readonly HEADING_STEP = 1e-3;
}

const wrap = (n: number) => ((n % 1) + 1) % 1;

/** One lap for a bird of a group that is `start` of the way round when the clock reads 0. */
export function sampleTrack(
  { path, lapMs, start }: Flight,
  mate: Wingmate,
): Track {
  const offset = wrap(start + mate.lead);
  // The clock time at which this bird reaches the end of the path and starts again.
  const seam = 1 - offset;
  // `lap` is whether the bird is before or after its seam, so a heading never looks across it.
  const position = (u: number, lap: number): Point => {
    const { x, y } = path(u + offset - lap);
    const bob = mate.bob * Math.sin(2 * Math.PI * mate.bobs * u + mate.dx);
    return { x: x + mate.dx, y: y + mate.dy + bob };
  };
  const lapOf = (u: number) => (u < seam ? 0 : 1);
  const headingsOver = (times: number[]) => {
    const headings: number[] = [];
    times.forEach((u, i) => {
      const a = position(u - Sampling.HEADING_STEP, lapOf(u));
      const b = position(u + Sampling.HEADING_STEP, lapOf(u));
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const last = i > 0 ? headings[i - 1] : angle;
      headings.push(angle - 360 * Math.round((angle - last) / 360));
    });
    return headings;
  };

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
  const points = at.map((u) => position(u, lapOf(u)));

  const wings = planWings({
    lapMs,
    speed: mate.speed,
    headings: headingsOver(grid),
    seamMs: seam * lapMs,
  });
  const starts = wings.map((step) => step.from / lapMs);
  return {
    at,
    x: points.map(({ x }) => x),
    y: points.map(({ y }) => y),
    angle: headingsOver(at),
    frame: stepKeys(
      starts,
      wings.map((step) => step.frame),
    ),
    side: stepKeys(
      starts,
      wings.map((step) => step.side),
    ),
  };
}
