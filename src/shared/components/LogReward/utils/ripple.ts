import type { ColorToken } from '@shared/theme/palette';
import type { RewardPiece } from '../models/rewardPiece';
import { easeOut, local } from './flight';

/** A ring spreading from the middle, flattened so it reads as lying on water. */
export function ripple(
  color: ColorToken,
  start: number,
  y = 0,
  size = 46,
): RewardPiece {
  return {
    path: 'M20 2a18 18 0 1 1 0 36a18 18 0 1 1 0 -36Z',
    viewBox: [40, 40],
    width: size,
    color,
    line: 2,
    pose: (t) => {
      const u = local(t, start, 0.45);
      return {
        x: 0,
        y,
        scale: 0.3 + 1.9 * easeOut(u),
        squash: 0.4,
        opacity: u > 0 ? 0.6 * (1 - u) : 0,
      };
    },
  };
}
