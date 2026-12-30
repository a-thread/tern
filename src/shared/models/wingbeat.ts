import { stepKeys } from './steps';

/** The sprite's one wingbeat, played straight through: up, down and back up. */
export class Wingbeat {
  /** How long each frame holds at normal speed, quickest at the top. */
  static readonly FRAME_MS = [
    40, 40, 40, 50, 70, 70, 60, 60, 60, 60, 70, 70, 50, 40, 40, 40,
  ];
  static readonly FRAME_COUNT = Wingbeat.FRAME_MS.length;
  static readonly BEAT_MS = Wingbeat.FRAME_MS.reduce((sum, ms) => sum + ms);
  /** Wings right up, and right down. Each is close to the other's mirror image. */
  static readonly TOP = 0;
  static readonly BOTTOM = 8;
  /** Wings coming level on the way down, where a glide holds. */
  static readonly LEVEL = [4, 5];
  /** When each frame starts, as fractions of one beat, and which it is. */
  static readonly KEYS = stepKeys(
    Wingbeat.FRAME_MS.map(
      (_, i) =>
        Wingbeat.FRAME_MS.slice(0, i).reduce((sum, ms) => sum + ms, 0) /
        Wingbeat.BEAT_MS,
    ),
    Wingbeat.FRAME_MS.map((_, i) => i),
  );
}
