import React from 'react';
import { Text } from 'react-native';
import { act, render } from '@testing-library/react-native';

import { LogRewardLayer, LogRewardTarget } from './LogRewardLayer';
import { LogKind } from './models/logKind';
import type { NewLog } from './hooks/useNewLogs';

let mockStill = false;
let mockNewLog: (log: NewLog) => void = () => {};
jest.mock('./hooks/useNewLogs', () => ({
  useNewLogs: (_: unknown, onNew: (log: NewLog) => void) => {
    mockNewLog = onNew;
  },
}));
jest.mock('../../hooks/useReduceMotion', () => ({
  useReduceMotion: () => mockStill,
}));
jest.mock('../../utils/measureInWindow', () => ({
  measureInWindow: async () => ({ x: 0, y: 200, width: 360, height: 600 }),
}));
jest.mock('./components/RewardBurst/RewardBurst', () => ({
  RewardBurst: () => {
    const { Text: Burst } = jest.requireActual('react-native');
    return <Burst>burst</Burst>;
  },
}));

async function log() {
  const screen = render(
    <LogRewardLayer logs={{}}>
      <LogRewardTarget name={LogKind.Meals}>
        <Text>Meals logged</Text>
      </LogRewardTarget>
    </LogRewardLayer>,
  );
  await act(async () => mockNewLog({ kind: LogKind.Meals }));
  return screen;
}

describe('LogRewardLayer', () => {
  beforeEach(() => (mockStill = false));

  it('plays a burst for a new log', async () => {
    expect((await log()).getByText('burst')).toBeTruthy();
  });

  it('plays nothing with Reduce Motion on', async () => {
    mockStill = true;
    expect((await log()).queryByText('burst')).toBeNull();
  });
});
