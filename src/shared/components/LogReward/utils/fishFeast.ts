import type { ColorToken } from '@shared/theme/palette';
import type { Reward, RewardPiece } from '../models/rewardPiece';
import { appear, between, local } from './flight';
import { ripple } from './ripple';

class Feast {
  static readonly MS = 1400;
  static readonly FISH = 5;
  static readonly DROPS = 14;
  static readonly FISH_COLORS: ColorToken[] = ['kelp', 'water', 'sun'];
  /** Nose to the right, forked tail, with the eye cut out. */
  static readonly FISH_PATH =
    'M23 7C19 1 11 1 7 5L1 1C2 5 2 9 1 13L7 9C11 13 19 13 23 7ZM18 4.6a1.3 1.3 0 1 0 0.01 0Z';
  static readonly DROP_PATH = 'M5 0C5 0 1 5 1 7a4 3.6 0 0 0 8 0C9 5 5 0 5 0Z';
}

/** A fish that leaps out, turns over the top of its arc and dives back. */
function fish(i: number): RewardPiece {
  const side = i % 2 === 0 ? 1 : -1;
  const reach = side * between(30, 130);
  const height = between(55, 105);
  const start = i * 0.07;
  return {
    path: Feast.FISH_PATH,
    viewBox: [24, 14],
    width: between(30, 42),
    color: Feast.FISH_COLORS[i % Feast.FISH_COLORS.length],
    mirrored: side < 0,
    pose: (t) => {
      const u = local(t, start, 0.68);
      // The slope of the arc, so the nose leads.
      const slope = Math.atan2(-4 * height * (1 - 2 * u), Math.abs(reach));
      return {
        x: reach * u,
        y: 14 - 4 * height * u * (1 - u),
        turn: (side * slope * 180) / Math.PI,
        opacity: appear(u, 0.8),
      };
    },
  };
}

function drop(i: number): RewardPiece {
  const vx = between(-110, 110);
  const up = between(40, 90);
  const start = between(0, 0.2);
  return {
    path: Feast.DROP_PATH,
    viewBox: [10, 11],
    width: between(6, 10),
    color: i % 2 === 0 ? 'water' : 'waterMid',
    pose: (t) => {
      const u = local(t, start, 0.6);
      return {
        x: vx * u,
        y: -4 * up * u * (1 - u) + 24 * u * u,
        scale: 1 - 0.4 * u,
        opacity: appear(u),
      };
    },
  };
}

/** Meals: the tern's dinner, fish leaping out of a splash. */
export const fishFeast: Reward = {
  duration: Feast.MS,
  pieces: () => [
    ripple('waterMid', 0),
    ripple('waterMid', 0.14),
    ...Array.from({ length: Feast.DROPS }, (_, i) => drop(i)),
    ...Array.from({ length: Feast.FISH }, (_, i) => fish(i)),
  ],
};
