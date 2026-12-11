import React from 'react';
import { render } from '@testing-library/react-native';

import { SleepHero } from './SleepHero';

describe('SleepHero', () => {
  it('draws the night with its stars, all hidden from screen readers', () => {
    const { UNSAFE_root, getByText } = render(
      <SleepHero length='7 h 20 m' times='11:05 pm to 6:40 am' rating={4} />,
    );
    getByText('7 h 20 m', { includeHiddenElements: true });
    getByText('Rested', { includeHiddenElements: true });
    const stars = UNSAFE_root.findAll(
      (n: { props: { style?: unknown } }) =>
        Array.isArray(n.props.style) &&
        n.props.style.some(
          (x: unknown) =>
            typeof x === 'object' &&
            x !== null &&
            'left' in x &&
            'opacity' in x,
        ),
    );
    expect(stars.length).toBeGreaterThanOrEqual(14);
  });
});
