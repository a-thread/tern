import React from 'react';
import { Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';

import { LogRewardLayer, LogRewardTarget } from './LogRewardLayer';
import { LogKind } from './models/logKind';
import type { NewLog } from './hooks/useNewLogs';

let mockStill = false;
let mockRects: object[] = [];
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
  measureInWindow: async () =>
    mockRects.shift() ?? { x: 0, y: 200, width: 360, height: 600 },
}));
jest.mock('./components/RewardBurst/RewardBurst', () => ({
  RewardBurst: ({ y }: { y: number }) => {
    const { Text: Burst } = jest.requireActual('react-native');
    return <Burst testID={`at ${y}`}>burst</Burst>;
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
  beforeEach(() => {
    mockStill = false;
    mockRects = [];
  });

  it('plays a burst for a new log', async () => {
    expect((await log()).getByText('burst')).toBeTruthy();
  });

  it('bursts from the row while a keyboard is still shrinking the screen', async () => {
    const screen = await log();
    const layout = { nativeEvent: { layout: { height: 600 } } };
    fireEvent(screen.getByText('Meals logged'), 'layout', layout);
    mockRects = [
      { x: 0, y: 200, width: 360, height: 300 },
      { x: 0, y: 640, width: 360, height: 60 },
    ];
    await act(async () => mockNewLog({ kind: LogKind.Meals }));
    expect(screen.getByTestId('at 470')).toBeTruthy();
  });

  it('plays nothing with Reduce Motion on', async () => {
    mockStill = true;
    expect((await log()).queryByText('burst')).toBeNull();
  });
});
