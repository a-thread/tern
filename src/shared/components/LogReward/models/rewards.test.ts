import { LogKind } from './logKind';
import { Rewards } from './rewards';

describe('Rewards', () => {
  it.each(Object.values(LogKind))('%s starts and ends out of sight', (kind) => {
    for (const piece of Rewards[kind].pieces()) {
      expect(piece.pose(0).opacity).toBe(0);
      expect(piece.pose(1).opacity).toBe(0);
    }
  });
});
