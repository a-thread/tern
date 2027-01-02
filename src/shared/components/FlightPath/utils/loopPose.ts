export class Loop {
  /** The stretch of the trail (0–1) the bird spends going round. */
  static readonly FROM = 0.76;
  static readonly TO = 0.92;
  /** In the trail's own units; more clips the bird at the top of the drawing. */
  static readonly RADIUS = 9;
}

/** How far a loop-the-loop takes the bird off the trail at `fraction`, and how it turns it. */
export function loopPose(fraction: number) {
  const along = (fraction - Loop.FROM) / (Loop.TO - Loop.FROM);
  if (along <= 0 || along >= 1) return { dx: 0, dy: 0, turn: 0 };
  const a = 2 * Math.PI * along;
  return {
    dx: Loop.RADIUS * Math.sin(a),
    dy: -Loop.RADIUS * (1 - Math.cos(a)),
    // Anticlockwise on screen: nose up first, over the top on its back.
    turn: -360 * along,
  };
}
