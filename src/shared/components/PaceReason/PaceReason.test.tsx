import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { PaceReason } from './PaceReason';

jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({ formatGoal: (lb: number) => `${+lb.toFixed(1)} lb` }),
}));

describe('PaceReason', () => {
  it('sets the pace now beside the aim', () => {
    render(<PaceReason gap={{ actualLb: -1.4, aimLb: -1 }} />);
    expect(
      screen.getByText(
        'You’re losing about 1.4 lb a week. This aim is for losing about 1 lb a week.',
      ),
    ).toBeTruthy();
  });

  it('words a steady weight and a gain', () => {
    render(<PaceReason gap={{ actualLb: 0.1, aimLb: 0.5 }} />);
    expect(
      screen.getByText(
        'Your weight is holding about steady. This aim is for gaining about 0.5 lb a week.',
      ),
    ).toBeTruthy();
  });

  it('says nothing without a reason', () => {
    render(<PaceReason gap={null} />);
    expect(screen.toJSON()).toBeNull();
  });
});
