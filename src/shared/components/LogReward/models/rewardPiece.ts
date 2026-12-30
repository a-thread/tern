import type { ColorToken } from '@shared/theme/palette';

/** Where a piece is at one moment, measured from the middle of what was logged. */
export type Pose = {
  x: number;
  y: number;
  /** Degrees. */
  turn?: number;
  scale?: number;
  /** Extra height on top of `scale`, for a wingbeat or a stretch. */
  squash?: number;
  opacity?: number;
};

export type RewardPiece = {
  /** Drawn in `viewBox`, centred on the pose. */
  path: string;
  viewBox: readonly [number, number];
  width: number;
  color: ColorToken;
  /** Outline only, of this width, for ripples and streaks. */
  line?: number;
  /** Faces left: mirrored before it is turned. */
  mirrored?: boolean;
  /** `t` runs 0 to 1 over the whole burst. */
  pose: (t: number) => Pose;
};

export type Reward = { duration: number; pieces: () => RewardPiece[] };
