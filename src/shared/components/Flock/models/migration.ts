import type { ColorToken } from '@shared/theme/palette';
import {
  loopTheLoop,
  passOver,
  tallEight,
  wideEight,
  type FlightPath,
  type Sky,
} from './flightPaths';
import type { Wingmate } from './flightTrack';

/** Smaller and paler reads as farther away. */
export type Member = Wingmate & { size: number; color: ColorToken };

export interface Group {
  path: (sky: Sky) => FlightPath;
  /** Time for one lap, in ms. */
  lapMs: number;
  /** How far round the group is when it first appears. */
  start: number;
  /** How solid its birds are, for a group so far off it fades into the sky. */
  opacity?: number;
  birds: Member[];
}

/** Terns travel in small loose flocks, not a V. Farthest first, so nearer birds pass in front. */
export class Migration {
  // prettier-ignore
  static readonly GROUPS: Group[] = [
    {
      path: passOver,
      lapMs: 21000,
      start: 0.3,
      opacity: 0.6,
      birds: [
        { lead: 0.09, dx: 0, dy: 0, bob: 3, bobs: 5, speed: 1.9, size: 13, color: 'dove' },
        { lead: 0.03, dx: 0, dy: 16, bob: 4, bobs: 4, speed: 2.1, size: 11, color: 'dove' },
        { lead: 0, dx: 0, dy: -9, bob: 3, bobs: 6, speed: 2, size: 12, color: 'dove' },
      ],
    },
    {
      path: wideEight,
      lapMs: 10000,
      start: 0.7,
      birds: [
        { lead: 0.06, dx: 0, dy: 0, bob: 5, bobs: 4, speed: 2, size: 26, color: 'dove' },
        { lead: 0.012, dx: -8, dy: 17, bob: 4, bobs: 6, speed: 2.15, size: 21, color: 'waterLight' },
        { lead: 0, dx: 26, dy: 24, bob: 6, bobs: 3, speed: 1.8, size: 18, color: 'dove' },
      ],
    },
    {
      path: loopTheLoop,
      lapMs: 8500,
      start: 0.17,
      birds: [
        { lead: 0.1, dx: 0, dy: 0, bob: 3, bobs: 4, speed: 2.2, size: 30, color: 'waterLight' },
        { lead: 0.05, dx: 7, dy: 15, bob: 4, bobs: 5, speed: 1.9, size: 24, color: 'dove' },
        { lead: 0, dx: -4, dy: 21, bob: 5, bobs: 3, speed: 2.35, size: 21, color: 'waterLight' },
      ],
    },
    {
      path: tallEight,
      lapMs: 12000,
      start: 0.04,
      birds: [
        { lead: 0.045, dx: 0, dy: 0, bob: 4, bobs: 5, speed: 2.1, size: 34, color: 'waterMid' },
        { lead: 0.01, dx: 28, dy: 20, bob: 6, bobs: 4, speed: 2, size: 27, color: 'waterMid' },
        { lead: 0, dx: -30, dy: 16, bob: 5, bobs: 6, speed: 2.25, size: 22, color: 'waterLight' },
      ],
    },
  ];
}
