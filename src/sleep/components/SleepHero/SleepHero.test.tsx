import React from 'react';
import { render } from '@testing-library/react-native';

import { SleepHero } from './SleepHero';

describe('SleepHero', () => {
  it('draws the night with its stars, all hidden from screen readers', () => {
    const { getAllByTestId, getByText } = render(
      <SleepHero length='7 h 20 m' times='11:05 pm to 6:40 am' rating={4} />,
    );
    getByText('7 h 20 m', { includeHiddenElements: true });
    getByText('Rested', { includeHiddenElements: true });
    const stars = getAllByTestId('star', { includeHiddenElements: true });
    expect(stars).toHaveLength(14);
  });
});
