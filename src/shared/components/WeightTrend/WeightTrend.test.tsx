import React from 'react';
import { AccessibilityInfo } from 'react-native';
import { Polyline } from 'react-native-svg';
import { act, fireEvent, render } from '@testing-library/react-native';

import { WeightTrend } from './WeightTrend';

const trend = [172.4, 171.9, 171.2];
const days = ['2026-08-01', '2026-08-04', '2026-08-08'];
const lb = (v: number) => `${v.toFixed(1)} lb`;

describe('WeightTrend taps', () => {
  it('is a plain chart without days, as on check-in and logging', () => {
    const ui = render(<WeightTrend trend={trend} />);
    expect(ui.queryAllByRole('button')).toHaveLength(0);
  });

  it('gives each point a button named by its date and value', () => {
    const ui = render(
      <WeightTrend trend={trend} days={days} formatValue={lb} />,
    );
    expect(ui.getAllByRole('button')).toHaveLength(3);
    expect(ui.getByLabelText('Aug 4 · 171.9 lb')).toBeTruthy();
  });

  it('shows the tapped point over the chart, moves with the next tap, and clears on a second tap', () => {
    const ui = render(
      <WeightTrend trend={trend} days={days} formatValue={lb} />,
    );
    expect(ui.queryByText(/lb$/)).toBeNull();

    fireEvent.press(ui.getByLabelText('Aug 1 · 172.4 lb'));
    expect(ui.getByText('Aug 1 · 172.4 lb')).toBeTruthy();

    fireEvent.press(ui.getByLabelText('Aug 8 · 171.2 lb'));
    expect(ui.queryByText('Aug 1 · 172.4 lb')).toBeNull();
    expect(ui.getByText('Aug 8 · 171.2 lb')).toBeTruthy();

    fireEvent.press(ui.getByLabelText('Aug 8 · 171.2 lb'));
    expect(ui.queryByText(/lb$/)).toBeNull();
  });

  it('ignores days that do not line up with the points', () => {
    const ui = render(<WeightTrend trend={trend} days={days.slice(1)} />);
    expect(ui.queryAllByRole('button')).toHaveLength(0);
  });
});

describe('WeightTrend entrance', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const drawn = async (first: React.ReactElement) => {
    jest.useFakeTimers();
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(false);
    const ui = render(first);
    await act(async () => {});
    act(() => jest.advanceTimersByTime(2000));
    return ui;
  };
  const hidden = (ui: ReturnType<typeof render>) =>
    ui.UNSAFE_getByType(Polyline).props.strokeDashoffset;

  it('stays drawn when a reading is added', async () => {
    const ui = await drawn(<WeightTrend trend={trend} spread={0.5} />);
    expect(hidden(ui)).toBe(0);
    ui.rerender(<WeightTrend trend={[...trend, 170]} spread={0.5} />);
    expect(hidden(ui)).toBe(0);
  });

  // `freezeOnBlur` suspends a tab left behind, which re-runs layout effects but not effects.
  it('is still drawn after its tab is frozen and shown again', async () => {
    const never = new Promise<never>(() => {});
    const Freeze = ({ on }: { on: boolean }) => {
      if (on) throw never;
      return null;
    };
    const tab = (frozen: boolean) => (
      <React.Suspense fallback={null}>
        <Freeze on={frozen} />
        <WeightTrend trend={trend} spread={0.5} />
      </React.Suspense>
    );
    const ui = await drawn(tab(false));
    await act(async () => ui.rerender(tab(true)));
    await act(async () => ui.rerender(tab(false)));
    act(() => jest.advanceTimersByTime(2000));
    expect(hidden(ui)).toBe(0);
  });

  it('draws again for a different span', async () => {
    const ui = await drawn(<WeightTrend trend={trend} days={days} />);
    ui.rerender(<WeightTrend trend={trend.slice(1)} days={days.slice(1)} />);
    expect(hidden(ui)).toBeGreaterThan(0);
  });

  it('finishes drawing when switched back before the next span finished', async () => {
    const first = <WeightTrend trend={trend} days={days} />;
    const ui = await drawn(first);
    ui.rerender(<WeightTrend trend={trend.slice(1)} days={days.slice(1)} />);
    act(() => jest.advanceTimersByTime(100));
    ui.rerender(first);
    act(() => jest.advanceTimersByTime(2000));
    expect(hidden(ui)).toBe(0);
  });

  it('shows the whole line at once with reduce motion on', async () => {
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    const ui = render(<WeightTrend trend={trend} spread={0.5} />);
    await act(async () => {});
    expect(ui.UNSAFE_getByType(Polyline).props.strokeDashoffset).toBe(0);
  });
});
