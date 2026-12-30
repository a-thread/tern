import type { Reward, RewardPiece } from '../models/rewardPiece';
import { appear, easeOut, local } from './flight';

class Night {
  static readonly MS = 1900;
  static readonly CRESCENT = 'M11 1a9.5 9.5 0 1 0 8 13.5A8 8 0 0 1 11 1Z';
  static readonly STAR =
    'M5 0C5.6 3.4 6.6 4.4 10 5C6.6 5.6 5.6 6.6 5 10C4.4 6.6 3.4 5.6 0 5C3.4 4.4 4.4 3.4 5 0Z';
  static readonly HALO = 'M20 0a20 20 0 1 1 0 40a20 20 0 1 1 0 -40Z';
  /** Where each star comes out, and when: [x, y, width, start]. */
  static readonly STARS = [
    [-44, -58, 14, 0.14],
    [46, -84, 11, 0.2],
    [-92, -30, 10, 0.26],
    [84, -44, 16, 0.3],
    [-66, -92, 9, 0.36],
    [22, -30, 8, 0.4],
    [-128, -66, 13, 0.44],
    [124, -78, 9, 0.48],
    [112, -10, 11, 0.52],
  ] as const;
}

const rise = (t: number) => 8 - 78 * easeOut(local(t, 0, 0.55));

/** A star that pops out, twinkles twice and goes. */
function star(
  [x, y, width, start]: (typeof Night.STARS)[number],
  i: number,
): RewardPiece {
  return {
    path: Night.STAR,
    viewBox: [10, 10],
    width,
    color: i % 3 === 0 ? 'night' : 'sun',
    pose: (t) => {
      const u = local(t, start, 0.46);
      return {
        x,
        y,
        turn: 60 * u,
        scale:
          easeOut(local(u, 0, 0.25)) * (1 + 0.3 * Math.sin(u * 4 * Math.PI)),
        opacity: appear(u, 0.6),
      };
    },
  };
}

const moon: RewardPiece = {
  path: Night.CRESCENT,
  viewBox: [21, 20],
  width: 42,
  color: 'sun',
  pose: (t) => ({
    x: 0,
    y: rise(t),
    turn: -28 + 28 * easeOut(local(t, 0, 0.7)),
    scale: 0.5 + 0.5 * easeOut(local(t, 0, 0.4)),
    opacity: appear(local(t, 0, 0.95), 0.75),
  }),
};

const halo: RewardPiece = {
  path: Night.HALO,
  viewBox: [40, 40],
  width: 72,
  color: 'night',
  pose: (t) => ({
    x: 0,
    y: rise(t),
    scale: 0.6 + 0.6 * easeOut(local(t, 0, 0.8)),
    opacity: 0.18 * appear(local(t, 0.08, 0.85), 0.5),
  }),
};

/** Sleep: the moon comes up and the stars come out round it. */
export const moonrise: Reward = {
  duration: Night.MS,
  pieces: () => [halo, moon, ...Night.STARS.map(star)],
};
