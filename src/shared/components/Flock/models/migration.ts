import type { ColorToken } from '@shared/theme/palette';
import { ribbon, type FlightPath, type Ribbon, type Sky } from './flightPaths';
import type { Wingmate } from './flightTrack';

/** Smaller and paler reads as farther away. */
export type Member = Wingmate & { size: number; color: ColorToken };

export interface Group {
  path: (sky: Sky) => FlightPath;
  /** Time for one lap, in ms. */
  lapMs: number;
  /** How far round the group is when it first appears. */
  start: number;
  birds: Member[];
}

/** A bird's gap to the one ahead (a share of a lap), its drop from the line in points, and size. */
type Place = [gap: number, dy: number, size: number];

/** Birds strung out along one line, listed from the leader back. */
export function skein(
  line: Ribbon & { lapMs: number; lead: number; color: ColorToken },
  places: Place[],
): Group {
  const behind = places.map((_, i) =>
    places.slice(0, i + 1).reduce((sum, [gap]) => sum + gap, 0),
  );
  const length = behind[behind.length - 1];
  return {
    path: (sky) => ribbon(line, sky),
    lapMs: line.lapMs,
    start: line.lead - length,
    birds: places.map(([, dy, size], i) => ({
      lead: length - behind[i],
      dx: 0,
      dy,
      // Varied by place in line, so neighbours don't rise, fall or flap together.
      bob: 2 + (i % 3),
      bobs: 3 + ((i * 2) % 5),
      speed: 1.25 + ((i * 3) % 7) * 0.05,
      size,
      color: line.color,
    })),
  };
}

/** Terns crossing in long loose lines. Farthest first, so nearer birds pass in front. */
export class Migration {
  // prettier-ignore
  static readonly GROUPS: Group[] = [
    skein({ height: 0.18, swell: 0.03, loop: 0, lapMs: 34000, lead: 0.82, color: 'dove' }, [
      [0.035, -6, 12], [0.05, 8, 11], [0.04, -3, 13], [0.085, 2, 12], [0.045, -10, 11],
      [0.06, 7, 13], [0.035, -2, 12], [0.05, 9, 11], [0.045, -5, 12],
    ]),
    skein({ height: 0.82, swell: 0.026, loop: 0, lapMs: 30000, lead: 0.7, color: 'waterLight' }, [
      [0.035, 4, 15], [0.06, -8, 13], [0.045, 9, 16], [0.085, -2, 14], [0.04, -10, 13],
      [0.05, 6, 16], [0.045, -4, 14],
    ]),
    skein({ height: 0.34, swell: 0.065, loop: 0.075, lapMs: 19000, lead: 0.98, color: 'waterMid' }, [
      [0.035, -5, 19], [0.045, 10, 17], [0.06, -12, 15], [0.035, 3, 17], [0.085, -7, 19],
      [0.045, 12, 14], [0.04, -2, 17], [0.06, 8, 15], [0.035, -11, 17], [0.05, 4, 19],
      [0.045, -6, 14], [0.035, 9, 15], [0.06, 0, 17],
    ]),
  ];
}
