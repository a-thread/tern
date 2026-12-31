import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from './BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import {
  SettingsProvider,
  useSettings,
} from './domain/settings/SettingsContext';
import { TrailColor } from './domain/settings/models/trailColor';
import {
  Subscriptions,
  type SubscriptionStatus,
} from './domain/subscription/models/subscription';
import { createMemorySubscriptionRepository } from './domain/subscription/subscription.repository';
import { SubscriptionProvider } from './domain/subscription/SubscriptionContext';
import { WaypointsProvider } from './domain/waypoints/WaypointsContext';
import { UnwellDaysProvider } from './domain/unwell-days/UnwellDaysContext';
import { createMemoryUnwellDaysRepository } from './domain/unwell-days/unwellDays.repository';
import WaypointsScreen from './journey/waypoints/WaypointsScreen';
import MilestoneScreen from './journey/milestone/MilestoneScreen';
import DestinationScreen from './journey/destination/DestinationScreen';
import StreakScreen from './today/streak/StreakScreen';
import WaypointsInfoScreen from './journey/waypoints-info/WaypointsInfoScreen';
import RouteInfoScreen from './journey/route-info/RouteInfoScreen';
import TrailScreen from './journey/trail/TrailScreen';
import { TernaryProvider } from './domain/ternary/TernaryContext';
import {
  createMemoryTernaryRepository,
  type TernaryRepository,
} from './domain/ternary/ternary.repository';
import { sampleTernary } from './domain/ternary/ternary.mock';

// The waypoints card asks whether a goal day can be reached today and what was skipped; the
// streak card, the streak and freezes held.
jest.mock('./domain/activity/ActivityContext', () => ({
  useActivity: () => ({ goalReachable: true, streak: 12, freezes: 1 }),
}));
jest.mock('./domain/movement/MovementContext', () => ({
  useMovement: () => ({ enabled: false }),
}));
jest.mock('./domain/food/FoodContext', () => ({
  useFood: () => ({ skippedMeals: [] }),
}));
jest.mock('@shared/state/ViewedDayContext', () => ({
  useViewedDay: () => ({ isToday: true }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

let trail: TrailColor | undefined;
function TrailProbe() {
  trail = useSettings().settings.trailColor;
  return null;
}

/** `ternary`: the ternary repository, when the person is in one; none by default. */
function open(
  screen: React.ReactElement,
  status: SubscriptionStatus = Subscriptions.NO_SUBSCRIPTION,
  ternary?: TernaryRepository,
) {
  const backend = createMemoryBackend();
  return render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SubscriptionProvider
          repo={createMemorySubscriptionRepository(status)}
          userId={null}
        >
          <SettingsProvider repo={backend.settings}>
            <WaypointsProvider repo={backend.waypoints}>
              <UnwellDaysProvider repo={createMemoryUnwellDaysRepository()}>
                <TernaryProvider repo={ternary}>{screen}</TernaryProvider>
                <TrailProbe />
              </UnwellDaysProvider>
            </WaypointsProvider>
          </SettingsProvider>
        </SubscriptionProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
}

const SUPPORTER: SubscriptionStatus = {
  active: true,
  renews: true,
  expiresAt: '2027-11-01T12:00:00.000Z',
  supporter: true,
};

// Only route.params is read; the screens navigate through useNavigation.
const screenProps = (params: object) =>
  ({ navigation: {}, route: { key: 'k', name: 'x', params } }) as unknown;
const waypointsProps = screenProps({ streak: 9 }) as React.ComponentProps<
  typeof WaypointsScreen
>;
const milestoneProps = screenProps({ waypoints: 3140 }) as React.ComponentProps<
  typeof MilestoneScreen
>;

describe('waypoints card', () => {
  it('shows the total, the streak, the next stop, and the way to Journey', async () => {
    const ui = open(<WaypointsScreen {...waypointsProps} />);
    await waitFor(() => expect(ui.getByText('Next stop')).toBeTruthy());
    expect(ui.getByText('Waypoints so far')).toBeTruthy();
    expect(ui.getByText('☀ 9-day streak')).toBeTruthy();
    expect(ui.getByText(/to go$/)).toBeTruthy();
    expect(ui.getByText('See your journey ›')).toBeTruthy();
  });
});

describe('milestone card', () => {
  it('names the stop, says something about it, and points to the next', async () => {
    const ui = open(<MilestoneScreen {...milestoneProps} />);
    await waitFor(() =>
      expect(ui.getByRole('header', { name: 'The Azores' })).toBeTruthy(),
    );
    expect(ui.getByText('Milestone reached')).toBeTruthy();
    expect(ui.getByText(/a rare patch of land/)).toBeTruthy();
    expect(ui.getByText(/^The Canary Islands · /)).toBeTruthy();
    // Not in a ternary: nothing to send a postcard to.
    expect(ui.queryByText('Send a postcard')).toBeNull();
  });

  it('offers to send the ternary a postcard from the stop, once', async () => {
    const repo = createMemoryTernaryRepository(sampleTernary('2026-11-15'));
    const ui = open(
      <MilestoneScreen {...milestoneProps} />,
      Subscriptions.NO_SUBSCRIPTION,
      repo,
    );
    fireEvent.press(
      await ui.findByLabelText(
        'Send Sunday Walkers a postcard from The Azores',
      ),
    );
    expect(
      await ui.findByLabelText('Postcard sent to Sunday Walkers'),
    ).toBeTruthy();
    expect(ui.getByText('Postcard sent')).toBeTruthy();
    const sent = (await repo.mine('2026-11-15'))!.postcards.find(
      (p) => p.yours,
    );
    expect(sent?.stopId).toBe('1-azores');
  });
});

describe('destination card', () => {
  const destinationProps = screenProps({
    waypoints: 3140,
  }) as React.ComponentProps<typeof DestinationScreen>;

  it('shows a photo with its credit, and facts about the stop', async () => {
    const ui = open(<DestinationScreen {...destinationProps} />);
    await waitFor(() =>
      expect(ui.getByRole('header', { name: 'The Azores' })).toBeTruthy(),
    );
    expect(ui.getByLabelText('Photo of The Azores')).toBeTruthy();
    expect(
      ui.getByText('Photo: Jules Verne Times Two · CC BY-SA 4.0'),
    ).toBeTruthy();
    expect(ui.getByText(/nine volcanic islands/)).toBeTruthy();
    // It opens from Journey, so there's no link back to it.
    expect(ui.queryByText('See your journey ›')).toBeNull();
    // Not in a ternary: nothing to send a postcard to.
    expect(ui.queryByText('Send a postcard')).toBeNull();
  });

  it('offers a postcard from a stop passed on this migration', async () => {
    const repo = createMemoryTernaryRepository(sampleTernary('2026-11-15'));
    const ui = open(
      <DestinationScreen {...destinationProps} />,
      Subscriptions.NO_SUBSCRIPTION,
      repo,
    );
    fireEvent.press(
      await ui.findByLabelText(
        'Send Sunday Walkers a postcard from The Azores',
      ),
    );
    expect(
      await ui.findByLabelText('Postcard sent to Sunday Walkers'),
    ).toBeTruthy();
    expect(ui.getByText('Postcard sent')).toBeTruthy();
    const sent = (await repo.mine('2026-11-15'))!.postcards.find(
      (p) => p.yours,
    );
    expect(sent?.stopId).toBe('1-azores');
  });
});

describe('waypoints info card', () => {
  it('explains waypoints and how days are counted', async () => {
    const ui = open(<WaypointsInfoScreen />);
    await waitFor(() => expect(ui.getByText('3,600')).toBeTruthy());
    expect(ui.getByText('Your waypoints')).toBeTruthy();
    expect(ui.getByText(/^earned on \d+ days?$/)).toBeTruthy();
    expect(
      ui.getByText(/A day counts once you earn at least one waypoint/),
    ).toBeTruthy();
    expect(ui.queryByText('See your journey ›')).toBeNull();
  });
});

describe('streak card', () => {
  it('shows what is held now and how freezes are earned and capped', async () => {
    const ui = open(<StreakScreen />);
    expect(ui.getByText('☀ 12 days')).toBeTruthy();
    expect(ui.getByText('❄ 1 of 2 freezes')).toBeTruthy();
    expect(ui.getByText(/every 7 days in a row/)).toBeTruthy();
    // Explaining streaks isn't about the journey, so there's no link to it.
    expect(ui.queryByText('See your journey ›')).toBeNull();
  });
});

describe('route info card', () => {
  it('says where the route comes from, and opens each paper', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    const ui = open(<RouteInfoScreen />);
    expect(
      ui.getByRole('header', { name: "A real tern's route" }),
    ).toBeTruthy();
    expect(ui.getByText('26 stops · 71,200 km')).toBeTruthy();
    expect(ui.getByText(/34,600 km south/)).toBeTruthy();
    fireEvent.press(
      ui.getByLabelText(/^Egevang et al\. 2010, PNAS: .*Opens the paper$/),
    );
    expect(openURL).toHaveBeenCalledWith(
      'https://doi.org/10.1073/pnas.0909493107',
    );
    expect(
      ui.getByLabelText(/^Alerstam et al\. 2019, Ecology and Evolution: /),
    ).toBeTruthy();
    openURL.mockRestore();
  });

  it('no longer holds the trail colors: they have their own card', async () => {
    const ui = open(<RouteInfoScreen />, SUPPORTER);
    expect(await ui.findByText("A real tern's route")).toBeTruthy();
    expect(ui.queryByLabelText('Twilight trail')).toBeNull();
  });
});

describe('trail card', () => {
  it('lets a Supporter choose the color of their trail, every name in full', async () => {
    const ui = open(<TrailScreen />, SUPPORTER);
    expect(await ui.findByText('Midnight sun')).toBeTruthy();
    fireEvent.press(ui.getByLabelText('Twilight trail'));
    await waitFor(() => expect(trail).toBe(TrailColor.Twilight));
    expect(
      ui.getByLabelText('Twilight trail').props.accessibilityState,
    ).toMatchObject({ checked: true });
  });

  it('offers no choice to anyone else', async () => {
    const ui = open(<TrailScreen />, { ...SUPPORTER, supporter: false });
    expect(
      await ui.findByRole('header', { name: 'Your tern’s trail' }),
    ).toBeTruthy();
    expect(ui.queryByLabelText('Twilight trail')).toBeNull();
    expect(
      ui.getByText('Supporters choose the color of their tern’s trail.'),
    ).toBeTruthy();
  });
});
