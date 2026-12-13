import React from 'react';
import { render, screen } from '@testing-library/react-native';

import {
  migrationProgress,
  routeMilestones,
} from '@/domain/waypoints/models/milestone';
import { RouteId } from '@/domain/waypoints/models/routes';
import { JourneyMap } from './JourneyMap';

jest.mock('@/domain/settings/SettingsContext', () => ({
  useSettings: () => ({ settings: {}, updateSettings: jest.fn() }),
}));
jest.mock('@/domain/subscription/SubscriptionContext', () => ({
  useSubscription: () => ({ supporter: false }),
}));

describe('JourneyMap', () => {
  it('heads past a stop the total sits exactly on', () => {
    const stops = routeMilestones(RouteId.Netherlands);
    // A total that comes back from `progress` a hair short of itself.
    const at = stops.findIndex((s) => s.waypoints === 21440);
    const { lap, progress } = migrationProgress(21440, RouteId.Netherlands);
    render(
      <JourneyMap progress={progress} lap={lap} route={RouteId.Netherlands} />,
    );

    expect(at).toBeGreaterThan(-1);
    expect(
      screen.getByLabelText(new RegExp(`Heading to ${stops[at + 1].name}`)),
    ).toBeTruthy();
  });
});
