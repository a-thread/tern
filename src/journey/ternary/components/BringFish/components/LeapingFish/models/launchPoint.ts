import type { Point } from '../LeapingFish';

export class LaunchSpot {
  /** How far to one side of the friend the fish starts, so it arcs rather than rising straight. */
  static readonly SWING = 120;
  /** Below the bottom edge by this much, so even the biggest fish starts out of sight. */
  static readonly BELOW = 60;
}

/**
 * Where a leap starts, in the room's coordinates: just below the bottom of the screen, off to
 * the side of the friend with more room.
 */
export function launchPoint(
  to: Point,
  room: { top: number; width: number },
  screenHeight: number,
): Point {
  const toward = to.x < room.width / 2 ? 1 : -1;
  return {
    x: to.x + toward * LaunchSpot.SWING,
    y: screenHeight - room.top + LaunchSpot.BELOW,
  };
}
