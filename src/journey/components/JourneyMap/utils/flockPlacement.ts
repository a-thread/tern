import { FlockIcons } from '../models/flockIcons';

export type FlockFriend = { name: string; resting: boolean; look: number };
export type PlacedFriend = FlockFriend & { key: string; x: number; y: number };

/**
 * Where each friend flies, in the map's own units: spaced in bird widths, so the cluster
 * keeps its size on screen however far the map is zoomed.
 */
export function placeFlock(
  flock: readonly FlockFriend[] | undefined,
  bird: { x: number; y: number },
  birdW: number,
): PlacedFriend[] {
  return (flock ?? []).slice(0, FlockIcons.SPOTS.length).map((friend, i) => ({
    ...friend,
    key: `${friend.look}-${friend.name}`,
    x: bird.x + FlockIcons.SPOTS[i].x * birdW,
    y: bird.y + FlockIcons.SPOTS[i].y * birdW,
  }));
}
