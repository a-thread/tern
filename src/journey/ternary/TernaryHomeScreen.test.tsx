import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastProvider } from '@shared/state/ToastContext';
import { createMemoryBackend } from '../../BackendContext';
import { SettingsProvider } from '../../domain/settings/SettingsContext';
import {
  type AppSettings,
  initialSettings,
} from '../../domain/settings/models/appSettings';
import { WaypointsProvider } from '../../domain/waypoints/WaypointsContext';
import { SavedMealsProvider } from '../../domain/saved-meals/SavedMealsContext';
import { SubscriptionProvider } from '../../domain/subscription/SubscriptionContext';
import { createMemorySubscriptionRepository } from '../../domain/subscription/subscription.repository';
import { TernaryProvider } from '../../domain/ternary/TernaryContext';
import { createMemoryTernaryRepository } from '../../domain/ternary/ternary.repository';
import { sampleTernary } from '../../domain/ternary/ternary.mock';
import { Milestones } from '../../domain/waypoints/models/milestone';
import TernaryHomeScreen from './TernaryHomeScreen';
import RecipeSwapScreen from './recipe-swap/RecipeSwapScreen';
import RecipeScreen from './recipe-swap/recipe/RecipeScreen';

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
  useIsFocused: () => true,
}));

const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

// At Iceland, the first stop, so its table is set.
const ternary = {
  ...sampleTernary('2026-11-10'),
  total: Milestones.STOPS[0].waypoints,
};

function open(
  Screen: React.ComponentType,
  overrides: Partial<AppSettings> = {},
  yours: Partial<typeof ternary> = {},
  repo = createMemoryTernaryRepository({ ...ternary, ...yours }),
) {
  const backend = createMemoryBackend();
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SubscriptionProvider
          repo={createMemorySubscriptionRepository()}
          userId={null}
        >
          <SettingsProvider
            repo={backend.settings}
            defaults={{ ...initialSettings, ...overrides }}
          >
            <WaypointsProvider repo={backend.waypoints}>
              <SavedMealsProvider repo={backend.savedMeals}>
                <TernaryProvider repo={repo}>
                  <Screen />
                </TernaryProvider>
              </SavedMealsProvider>
            </WaypointsProvider>
          </SettingsProvider>
        </SubscriptionProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
}

describe('TernaryHomeScreen', () => {
  it("doesn't offer to start one while yours is loading", async () => {
    const repo = createMemoryTernaryRepository(ternary);
    repo.mine = () => new Promise(() => {});

    open(TernaryHomeScreen, {}, {}, repo);
    await act(async () => {});

    expect(screen.queryByText('Fly with friends')).toBeNull();
  });

  it("doesn't offer to start one when yours couldn't load", async () => {
    const repo = createMemoryTernaryRepository(ternary);
    repo.mine = () => Promise.reject(new Error('offline'));
    jest.spyOn(console, 'warn').mockImplementation(() => {});

    open(TernaryHomeScreen, {}, {}, repo);

    expect(await screen.findByText("Couldn't load your ternary")).toBeTruthy();
    expect(screen.getByText('Try again')).toBeTruthy();
    jest.restoreAllMocks();
  });

  it('lists only who is flying today, and never a quiet friend', async () => {
    open(TernaryHomeScreen);
    expect(await screen.findByText('Flying today')).toBeTruthy();
    expect(screen.getByText('Resting')).toBeTruthy();
    // Sam is quiet: offered a fish, but not listed as flying, and not as missing.
    expect(screen.getByLabelText('Bring Sam a fish')).toBeTruthy();
    expect(screen.getAllByText('Sam')).toHaveLength(1);
    expect(screen.queryByText(/missing|behind|inactive/i)).toBeNull();
  });

  it('lists you as hidden while you fly privately, and a tap unhides you', async () => {
    const alert = jest.spyOn(Alert, 'alert');
    open(TernaryHomeScreen, {}, { flyPrivately: true });
    expect(await screen.findByText('Hidden')).toBeTruthy();
    expect(screen.getByText(/Only you see your own bird/)).toBeTruthy();

    fireEvent.press(screen.getByText('Hidden'));
    const buttons = alert.mock.calls[0][2]!;
    await act(async () => {
      await buttons[buttons.length - 1].onPress!();
    });
    expect(screen.queryByText('Hidden')).toBeNull();
    expect(screen.queryByText(/Only you see your own bird/)).toBeNull();
    alert.mockRestore();
  });

  it('lists you as hidden even before you show up today', async () => {
    open(
      TernaryHomeScreen,
      {},
      {
        flyPrivately: true,
        members: ternary.members.map((m) =>
          m.you ? { ...m, presence: null } : m,
        ),
      },
    );
    expect(await screen.findByText('Hidden')).toBeTruthy();
  });

  it('never says hidden when you don’t fly privately', async () => {
    open(TernaryHomeScreen);
    expect(await screen.findByText('Flying today')).toBeTruthy();
    expect(screen.queryByText('Hidden')).toBeNull();
  });

  it('shows a fish waiting', async () => {
    open(TernaryHomeScreen);
    expect(await screen.findByText('Maya brought you a fish')).toBeTruthy();
  });

  it('marks the friend you brought a fish to, once it lands', async () => {
    // With Reduce Motion the fish lands at once, with no leap to measure.
    jest
      .spyOn(AccessibilityInfo, 'isReduceMotionEnabled')
      .mockResolvedValue(true);
    open(TernaryHomeScreen);
    fireEvent.press(await screen.findByLabelText('Bring Sam a fish'));
    expect(await screen.findByText('brought')).toBeTruthy();
    expect(
      screen.getByLabelText('Bring Sam a fish').props.accessibilityHint,
    ).toBe('You brought them a fish today');
  });
});

describe('RecipeSwapScreen', () => {
  it('shows what friends shared at this stop, foods only', async () => {
    open(RecipeSwapScreen);
    expect(await screen.findByText('Red lentil soup')).toBeTruthy();
    expect(screen.getByText('Shared here')).toBeTruthy();
    expect(screen.queryByText(/calorie|kcal/i)).toBeNull();
  });

  it("hides friends' recipes when that safeguard is on", async () => {
    open(RecipeSwapScreen, {
      hideFriendsFood: true,
      keptRecipes: [
        { id: 'k1', name: 'Miso noodles', foods: ['noodles'], fromName: 'Sam' },
      ],
    });
    expect(await screen.findByText('Share a meal')).toBeTruthy();
    expect(screen.queryByText('Red lentil soup')).toBeNull();
    // Kept recipes are friends' too, so they're hidden with the rest.
    expect(screen.queryByText('Miso noodles')).toBeNull();
    expect(screen.queryByText('Kept to cook')).toBeNull();
  });
});

describe('RecipeScreen', () => {
  const Recipe = () => (
    <RecipeScreen
      route={{ key: 'r', name: 'Recipe', params: { id: 'd1' } }}
      navigation={{} as never}
    />
  );

  it("lists a friend's recipe's foods, and keeps it to cook", async () => {
    open(Recipe);
    expect(await screen.findByText('Shared by Maya at Iceland')).toBeTruthy();
    expect(screen.getByText('Coconut milk')).toBeTruthy();
    fireEvent.press(screen.getByText('Keep this recipe'));
    expect(await screen.findByText('Kept to cook · remove')).toBeTruthy();
  });

  it('can report a friend’s recipe', async () => {
    open(Recipe);
    expect(await screen.findByText('Report this recipe')).toBeTruthy();
  });
});
