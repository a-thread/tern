/** A fish's leap, sampled at each step: where it is and which way its nose points. */
export type LeapPath = { xs: number[]; ys: number[]; turns: string[] };

export class LeapShape {
  static readonly STEPS = 12;
  /** How far above the straight line the leap bows, at least, in points. */
  static readonly ARC = 56;
  /** Extra bow on a steep climb, so the fish still tops out and dives into the end. */
  static readonly DIVE = 80;
}

/** Enough bow that the leap is already heading down when it lands, even climbing steeply. */
export const arcFor = (dy: number) =>
  Math.max(LeapShape.ARC, -dy / 4 + LeapShape.DIVE);

export const LEAP_INPUT = Array.from(
  { length: LeapShape.STEPS + 1 },
  (_, i) => i / LeapShape.STEPS,
);

/**
 * A parabola from (0, 0) to (dx, dy) that bows `arc` points upward. Turns assume the fish is
 * drawn flipped to face the way it travels, so it noses up off the line and dives into the end.
 */
export function leapPath(dx: number, dy: number, arc = arcFor(dy)): LeapPath {
  const right = dx >= 0;
  const xs: number[] = [];
  const ys: number[] = [];
  const turns: string[] = [];
  for (const t of LEAP_INPUT) {
    xs.push(dx * t);
    ys.push(dy * t - 4 * arc * t * (1 - t));
    const vx = Math.abs(dx);
    const vy = dy - 4 * arc * (1 - 2 * t);
    const deg = (Math.atan2(right ? vy : -vy, vx) * 180) / Math.PI;
    turns.push(`${deg.toFixed(1)}deg`);
  }
  return { xs, ys, turns };
}
