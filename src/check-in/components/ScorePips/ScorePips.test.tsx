import React from 'react';
import { render } from '@testing-library/react-native';

import { MoodMetric } from '@/domain/mood/models/moodEntry';
import { ScorePips } from './ScorePips';

describe('ScorePips', () => {
  it('tells a screen reader which score is set', () => {
    const ui = render(
      <ScorePips
        metric={MoodMetric.Stress}
        label='Stress'
        value={3}
        onSet={() => {}}
      />,
    );
    expect(ui.getByRole('button', { selected: true })).toBe(
      ui.getByRole('button', { name: 'Set stress to 3' }),
    );
  });
});
