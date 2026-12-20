import type { ColorToken } from '@shared/theme/palette';

/** What a burst is made of and how it moves. Every look is as big and bright as the next. */
export type BurstLook = {
  /** Paths drawn in a 10 by 10 box, alternating with `fills`. */
  shapes: readonly [string, string];
  /** The second fill gets `edge`, so a pale one still reads on a card. */
  fills: readonly [ColorToken, ColorToken];
  edge: ColorToken;
  count: number;
  /** How far a piece travels from where it starts. */
  reach: readonly [number, number];
  /** Added to the downward travel by the end: negative floats up. */
  fall: readonly [number, number];
  /** Sideways sway as it travels, in px. */
  sway: number;
  /** Pieces point their tip away from the centre, like petals, instead of tumbling. */
  radial: boolean;
  /** The most a piece turns, in degrees. */
  spin: number;
  size: readonly [number, number];
  ripples: number;
  /** A soft swell behind the pieces. */
  glow: boolean;
  /** Pieces appear one after another round a ring first, then fly out. */
  dial: boolean;
};

/** Sleep, and the default: yellow and white stars that rise and drift down. */
export class BurstLooks {
  static readonly STARS: BurstLook = {
    shapes: [
      'M5 0C5.6 3.4 6.6 4.4 10 5C6.6 5.6 5.6 6.6 5 10C4.4 6.6 3.4 5.6 0 5C3.4 4.4 4.4 3.4 5 0Z',
      'M5 0C5.6 3.4 6.6 4.4 10 5C6.6 5.6 5.6 6.6 5 10C4.4 6.6 3.4 5.6 0 5C3.4 4.4 4.4 3.4 5 0Z',
    ],
    fills: ['sun', 'onAction'],
    edge: 'sun',
    count: 18,
    reach: [34, 72],
    fall: [10, 22],
    sway: 0,
    spin: 200,
    size: [0.8, 1.7],
    ripples: 2,
    glow: false,
    dial: false,
    radial: false,
  };

  /** Medication: a ring that draws itself, then flies apart as glints. */
  static readonly DIAL: BurstLook = {
    shapes: ['M5 0L10 5L5 10L0 5Z', 'M5 0L10 5L5 10L0 5Z'],
    fills: ['violet', 'sun'],
    edge: 'violet',
    count: 16,
    reach: [26, 58],
    fall: [0, 8],
    sway: 0,
    spin: 120,
    size: [0.7, 1.1],
    ripples: 0,
    glow: false,
    dial: true,
    radial: false,
  };

  /** Fullness: kelp blades and air bladders that float up, swaying. */
  static readonly LEAVES: BurstLook = {
    shapes: [
      'M6.1 0C7.6 2 7.2 3.4 5.9 5C4.6 6.6 4.4 8.2 5.7 10L3.9 10C2.8 8.2 2.8 6.6 4.1 5C5.4 3.4 5.6 2 4.3 0Z',
      'M2.6 5a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z',
    ],
    fills: ['kelp', 'kelpTint'],
    edge: 'kelp',
    count: 16,
    reach: [24, 56],
    fall: [-34, -14],
    sway: 7,
    spin: 35,
    size: [1.1, 1.9],
    ripples: 1,
    glow: false,
    dial: false,
    radial: false,
  };

  /** Feeling: petals opening out of a soft violet swell. */
  static readonly BLOOM: BurstLook = {
    shapes: [
      'M5 0C7.4 2.4 9.2 5 7.4 8C6.7 9.2 5.9 10 5 10C4.1 10 3.3 9.2 2.6 8C0.8 5 2.6 2.4 5 0Z',
      'M5 0C7.4 2.4 9.2 5 7.4 8C6.7 9.2 5.9 10 5 10C4.1 10 3.3 9.2 2.6 8C0.8 5 2.6 2.4 5 0Z',
    ],
    fills: ['violet', 'violetTint'],
    edge: 'violet',
    count: 14,
    reach: [22, 50],
    fall: [2, 10],
    sway: 4,
    spin: 25,
    size: [0.9, 1.6],
    ripples: 0,
    glow: true,
    dial: false,
    radial: true,
  };
}
