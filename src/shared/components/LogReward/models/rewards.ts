import { fishFeast } from '../utils/fishFeast';
import { settlingFeathers } from '../utils/settlingFeathers';
import { moonrise } from '../utils/moonrise';
import { tailwind } from '../utils/tailwind';
import { LogKind } from './logKind';
import type { Reward } from './rewardPiece';

export const Rewards: Record<LogKind, Reward> = {
  [LogKind.Meals]: fishFeast,
  [LogKind.Weight]: settlingFeathers,
  [LogKind.Sleep]: moonrise,
  [LogKind.Movement]: tailwind,
};
