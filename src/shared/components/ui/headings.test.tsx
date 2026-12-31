import React from 'react';
import { render } from '@testing-library/react-native';

import { DayOptionsSheet } from '@/today/components/WeekStrip/components/DayOptions/components/DayOptionsSheet/DayOptionsSheet';
import { RestOption } from '@/today/components/WeekStrip/components/DayOptions/utils/dayOptions';
import { IntakeInfoSheet } from '../IntakeBars/components/IntakeInfoSheet/IntakeInfoSheet';
import { IntakeInfoKind } from '../IntakeBars/components/IntakeInfoSheet/models/intakeInfoCopy';
import { NovaInfoSheet } from '../NovaInfoSheet/NovaInfoSheet';
import { GroupLabel } from './Layout';
import { PushHeader } from './SheetChrome';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const nothing = () => {};

describe('headings', () => {
  it('can be jumped between by a screen reader', () => {
    const ui = render(
      <>
        <PushHeader title='Water' onBack={nothing} />
        <GroupLabel>Reminders</GroupLabel>
      </>,
    );
    expect(ui.getByRole('header', { name: 'Water' })).toBeTruthy();
    expect(ui.getByRole('header', { name: 'Reminders' })).toBeTruthy();
  });

  it.each([
    [
      'About processing levels',
      <NovaInfoSheet key='nova' visible onClose={nothing} footnote='' />,
    ],
    [
      'About your target zone',
      <IntakeInfoSheet
        key='intake'
        kind={IntakeInfoKind.Calories}
        proteinAsMinimum={false}
        visible
        onClose={nothing}
      />,
    ],
    [
      'Today',
      <DayOptionsSheet
        key='day'
        visible
        onClose={nothing}
        rest={RestOption.Hidden}
        restLeft={0}
        onRest={nothing}
        onUnwell={nothing}
      />,
    ],
  ])('names a sheet by its heading: %s', (name, sheet) => {
    expect(render(sheet).getByRole('header', { name })).toBeTruthy();
  });
});
