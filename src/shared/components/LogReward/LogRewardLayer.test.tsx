import React from 'react';
import { Text } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';

import { LogRewardLayer, LogRewardTarget } from './LogRewardLayer';
import { LogKind } from './models/logKind';
import type { NewLog } from './hooks/useNewLogs';

let mockStill = false;
let mockRects: object[] = [];
let mockWindow = { width: 360, height: 800, scale: 2, fontScale: 1 };
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockWindow,
}));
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

const layer = () => (
  <LogRewardLayer logs={{}}>
    <LogRewardTarget name={LogKind.Meals}>
      <Text>Meals logged</Text>
    </LogRewardTarget>
  </LogRewardLayer>
);

async function log() {
  const screen = render(layer());
  await act(async () => mockNewLog({ kind: LogKind.Meals }));
  return screen;
}

describe('LogRewardLayer', () => {
  beforeEach(() => {
    mockStill = false;
    mockRects = [];
    mockWindow = { ...mockWindow, height: 800 };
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

  it('forgets the taller height once the window shrinks, as on folding', async () => {
    const screen = await log();
    const layout = { nativeEvent: { layout: { height: 600 } } };
    fireEvent(screen.getByText('Meals logged'), 'layout', layout);
    mockWindow = { ...mockWindow, height: 500 };
    screen.rerender(layer());
    mockRects = [
      { x: 0, y: 200, width: 360, height: 300 },
      { x: 0, y: 640, width: 360, height: 60 },
    ];
    await act(async () => mockNewLog({ kind: LogKind.Meals }));
    expect(screen.getByTestId('at 250')).toBeTruthy();
  });

  it('plays nothing with Reduce Motion on', async () => {
    mockStill = true;
    expect((await log()).queryByText('burst')).toBeNull();
  });
});
