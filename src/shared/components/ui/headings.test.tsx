import React from 'react';
import { render } from '@testing-library/react-native';

import { GroupLabel } from './Layout';
import { PushHeader } from './SheetChrome';

describe('headings', () => {
  it('can be jumped between by a screen reader', () => {
    const ui = render(
      <>
        <PushHeader title='Water' onBack={() => {}} />
        <GroupLabel>Reminders</GroupLabel>
      </>,
    );
    expect(ui.getByRole('header', { name: 'Water' })).toBeTruthy();
    expect(ui.getByRole('header', { name: 'Reminders' })).toBeTruthy();
  });
});
