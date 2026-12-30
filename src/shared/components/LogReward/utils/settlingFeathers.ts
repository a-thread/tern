import type { ColorToken } from '@shared/theme/palette';
import type { Reward, RewardPiece } from '../models/rewardPiece';
import { appear, between, easeOut, local } from './flight';
import { ripple } from './ripple';

class Settling {
  static readonly MS = 1900;
  static readonly FEATHERS = 8;
  static readonly COLORS: ColorToken[] = ['water', 'violet', 'waterMid'];
  /** A feather lying flat, its shaft cut out of it. */
  static readonly PATH =
    'M1 9C5 3 13 0 23 1C21 7 13 10 5 8.6L1 9.8ZM4 8.2L18 3.4L18.4 4.2Z';
}

/** A feather that rocks down from above and comes to rest beside the row. */
function feather(i: number): RewardPiece {
  const rest = (i / (Settling.FEATHERS - 1) - 0.5) * 220 + between(-12, 12);
  const from = between(-105, -60);
  const land = between(4, 22);
  const sway = between(10, 20);
  const phase = i % 2 === 0 ? 1 : -1;
  const start = between(0, 0.18);
  return {
    path: Settling.PATH,
    viewBox: [24, 11],
    width: between(20, 30),
    color: Settling.COLORS[i % Settling.COLORS.length],
    mirrored: phase < 0,
    pose: (t) => {
      const u = local(t, start, 0.8);
      // The swing dies away as it settles.
      const swing = Math.sin(u * Math.PI * 3.2) * (1 - u) * phase;
      return {
        x: rest + sway * swing,
        y: from + (land - from) * easeOut(u),
        turn: 34 * swing,
        opacity: appear(u, 0.75),
      };
    },
  };
}

/** Weight: feathers coming to rest. The same quiet moment whichever way the number went. */
export const settlingFeathers: Reward = {
  duration: Settling.MS,
  pieces: () => [
    ripple('waterMid', 0.42, 12, 58),
    ripple('violet', 0.52, 12, 58),
    ...Array.from({ length: Settling.FEATHERS }, (_, i) => feather(i)),
  ],
};
