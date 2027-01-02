import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';

import { TrackerId } from '../../models/tracker';
import type { DoneRow, TodayItem } from '../../hooks/todayItem';
import { DoneList } from './DoneList';

const mockItems: { current: TodayItem[] } = { current: [] };
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('../../hooks/useTodayItems', () => ({
  useTodayItems: () => mockItems.current,
}));
jest.mock('../../hooks/useOpenWaterSheet', () => ({
  useOpenWaterSheet: () => jest.fn(),
}));
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({
    day: '2026-12-10',
    today: '2026-12-10',
    isToday: true,
    editable: true,
  }),
}));

const done = (key: string, title: string, extra: Partial<DoneRow> = {}) =>
  ({
    id: TrackerId.Medication,
    key,
    order: 0,
    doneForReminders: true,
    done: { title, brief: title.toLowerCase(), ...extra },
  }) satisfies TodayItem;

const rows = [
  done('a', 'Slept 7 h 20 m', {
    below: <Text>rating tiles</Text>,
  }),
  done('b', 'Took metformin'),
  done('c', 'Weighed in'),
  done('d', 'Checked in'),
];

describe('DoneList', () => {
  it('lists every row while there are four or fewer', () => {
    mockItems.current = rows;
    const ui = render(<DoneList />);
    expect(ui.getByText('Today so far')).toBeTruthy();
    for (const r of rows) expect(ui.getByText(r.done.title)).toBeTruthy();
    expect(ui.getByText('rating tiles')).toBeTruthy();
    expect(ui.queryByText('Show less')).toBeNull();
  });

  it('folds into a summary row past four, keeping inline controls, and opens on tap', () => {
    mockItems.current = [...rows, done('e', 'Drank 64 oz')];
    const ui = render(<DoneList />);

    expect(
      ui.getByText('Slept 7 h 20 m, took metformin, +3 more'),
    ).toBeTruthy();
    expect(ui.queryByText('Weighed in')).toBeNull();
    expect(ui.getByText('rating tiles')).toBeTruthy();

    fireEvent.press(
      ui.getByLabelText(
        'Today so far: slept 7 h 20 m, took metformin, weighed in, checked in, drank 64 oz',
      ),
    );
    expect(ui.getByText('Weighed in')).toBeTruthy();
    expect(ui.getByText('Drank 64 oz')).toBeTruthy();
    expect(ui.getAllByText('rating tiles')).toHaveLength(1);

    fireEvent.press(ui.getByText('Show less'));
    expect(ui.queryByText('Weighed in')).toBeNull();
    expect(
      ui.getByText('Slept 7 h 20 m, took metformin, +3 more'),
    ).toBeTruthy();
    expect(ui.getByText('rating tiles')).toBeTruthy();
  });

  it('keeps a row with its own Undo out of the fold, so undoing stays one tap', () => {
    const undo = <Text>Undo</Text>;
    mockItems.current = [
      ...rows,
      done('e', 'Drank 64 oz'),
      done('f', 'Took iron', { right: undo }),
    ];
    const ui = render(<DoneList />);

    expect(
      ui.getByText('Slept 7 h 20 m, took metformin, +3 more'),
    ).toBeTruthy();
    expect(ui.getByText('Took iron')).toBeTruthy();
    expect(ui.getByText('Undo')).toBeTruthy();
    expect(
      ui.getByLabelText(
        'Today so far: slept 7 h 20 m, took metformin, weighed in, checked in, drank 64 oz',
      ),
    ).toBeTruthy();
  });

  it('stays open when too few rows are left to fold', () => {
    const undo = { right: <Text>Undo</Text> };
    mockItems.current = [
      done('a', 'Weighed in'),
      done('b', 'Took iron', undo),
      done('c', 'Took zinc', undo),
      done('d', 'Took D', undo),
      done('e', 'Took B12', undo),
    ];
    const ui = render(<DoneList />);
    expect(ui.getByText('Weighed in')).toBeTruthy();
    expect(ui.queryByText('Show less')).toBeNull();
  });
});
