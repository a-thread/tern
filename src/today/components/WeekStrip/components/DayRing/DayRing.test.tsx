import React from 'react';
import { render } from '@testing-library/react-native';

import { DayRing } from './DayRing';

const frost = { includeHiddenElements: true };

describe('DayRing', () => {
  it('marks a day a streak freeze covered with a snowflake', () => {
    const ui = render(<DayRing progress={0} label='M' frozen />);
    expect(ui.getByTestId('frost-mark', frost)).toBeTruthy();
  });

  it('leaves other days unmarked', () => {
    const ui = render(<DayRing progress={0.5} label='M' />);
    expect(ui.queryByTestId('frost-mark', frost)).toBeNull();
  });
});
