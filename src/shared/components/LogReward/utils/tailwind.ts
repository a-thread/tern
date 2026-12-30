import type { Reward, RewardPiece } from '../models/rewardPiece';
import { appear, between, easeOut, local } from './flight';

class Wind {
  static readonly MS = 1600;
  static readonly STREAKS = 9;
  /** A tern seen head on: swept wings and a forked tail. */
  static readonly TERN =
    'M16 8C12 2 6 0 0 3C6 3.5 10.5 7 13.5 11L11.5 16L16 13L20.5 16L18.5 11C21.5 7 26 3.5 32 3C26 0 20 2 16 8Z';
  static readonly GUST = 'M2 4C10 1 18 7 30 3';
  /** Each bird: [width, height above the row, start]. */
  static readonly BIRDS = [
    [64, -26, 0.04],
    [48, -62, 0.14],
    [38, 6, 0.22],
  ] as const;
}

/** A bird beating across the row and lifting away. */
function tern(
  [width, lift, start]: (typeof Wind.BIRDS)[number],
  i: number,
): RewardPiece {
  return {
    path: Wind.TERN,
    viewBox: [32, 16],
    width,
    color: i === 0 ? 'coral' : 'water',
    pose: (t) => {
      const u = local(t, start, 0.72);
      return {
        x: -170 + 340 * u,
        y: lift + 24 - 62 * u * u,
        turn: 4 - 22 * u,
        squash: 0.3 + 0.7 * Math.abs(Math.cos(u * Math.PI * 4.5)),
        opacity: appear(u, 0.75),
      };
    },
  };
}

function gust(i: number): RewardPiece {
  const y = between(-70, 24);
  const from = between(-170, -70);
  const run = between(120, 210);
  const start = (i / Wind.STREAKS) * 0.45;
  return {
    path: Wind.GUST,
    viewBox: [32, 8],
    width: between(44, 76),
    color: 'waterMid',
    line: 1.8,
    pose: (t) => {
      const u = local(t, start, 0.42);
      return { x: from + run * easeOut(u), y, opacity: 0.8 * appear(u, 0.4) };
    },
  };
}

/** Movement: terns on a tailwind. */
export const tailwind: Reward = {
  duration: Wind.MS,
  pieces: () => [
    ...Array.from({ length: Wind.STREAKS }, (_, i) => gust(i)),
    ...Wind.BIRDS.map(tern),
  ],
};
