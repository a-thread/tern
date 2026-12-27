import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { PaceTrend } from '@/domain/food/models/targetAdvice';
import { PaceReason } from './PaceReason';

jest.mock('@/domain/settings/hooks/useUnits', () => ({
  useUnits: () => ({ formatGoal: (lb: number) => `${+lb.toFixed(1)} lb` }),
}));

describe('PaceReason', () => {
  it('sets the pace now beside the aim', () => {
    render(
      <PaceReason
        gap={{
          actualLb: -1.4,
          aimLb: -1,
          trend: PaceTrend.Losing,
          aimTrend: PaceTrend.Losing,
        }}
      />,
    );
    expect(
      screen.getByText(
        'You’re losing about 1.4 lb a week. This aim is for losing about 1 lb a week.',
      ),
    ).toBeTruthy();
  });

  it('words a steady weight and a gain', () => {
    render(
      <PaceReason
        gap={{
          actualLb: 0.1,
          aimLb: 0.5,
          trend: PaceTrend.Steady,
          aimTrend: PaceTrend.Gaining,
        }}
      />,
    );
    expect(
      screen.getByText(
        'Your weight is holding about steady. This aim is for gaining about 0.5 lb a week.',
      ),
    ).toBeTruthy();
  });

  it('says nothing when both paces read the same, as they can in kg', () => {
    // The mock rounds to one decimal, as formatGoal does.
    render(
      <PaceReason
        gap={{
          actualLb: -1.04,
          aimLb: -0.96,
          trend: PaceTrend.Losing,
          aimTrend: PaceTrend.Losing,
        }}
      />,
    );
    expect(screen.toJSON()).toBeNull();
  });

  it('says nothing without a reason', () => {
    render(<PaceReason gap={null} />);
    expect(screen.toJSON()).toBeNull();
  });
});
