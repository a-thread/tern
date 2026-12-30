import { fishFeast } from '../utils/fishFeast';
import { LogKind } from './logKind';
import type { Reward } from './rewardPiece';

export const Rewards: Record<LogKind, Reward> = {
  [LogKind.Meals]: fishFeast,
};
