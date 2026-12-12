import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { createMemoryBackend } from '../BackendContext';
import { ToastProvider } from '@shared/state/ToastContext';
import {
  ViewedDayProvider,
  useViewedDay,
  type ViewedDay,
} from '@shared/state/ViewedDayContext';
import { addDays, dayKey, formatLongDate } from '@shared/utils/date';
import { FoodProvider } from '../domain/food/FoodContext';
import { WaypointsProvider } from '../domain/waypoints/WaypointsContext';
import { SettingsProvider } from '../domain/settings/SettingsContext';
import { WaterProvider } from '../domain/water/WaterContext';
import { MealCheckInsProvider } from '../domain/meal-check-ins/MealCheckInsContext';
import { DigestionProvider } from '../domain/digestion/DigestionContext';
import { initialSettings } from '../domain/settings/models/appSettings';
import { Meal } from '../domain/food/models/foodEntry';
import { Onboarding, Tips } from '../domain/settings/models/onboarding';
import FoodScreen from './FoodScreen';

jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => true,
}));
// The test renderer has no layout, so every view measures as a small box near the top.
jest.mock('@shared/utils/measureInWindow', () => ({
  measureInWindow: async () => ({ x: 16, y: 120, width: 320, height: 40 }),
}));
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
  useIsFocused: () => true,
}));

const today = dayKey();
const metrics = {
  frame: { x: 0, y: 0, width: 360, height: 800 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

/** Hands the test the viewed day, to pick days the way the week strip does. */
function Grab({ into }: { into: { current: ViewedDay | null } }) {
  into.current = useViewedDay();
  return null;
}

async function open({
  checkInAfterMeals = false,
  withTips = false,
  trackFiber = false,
  fiberOff = false,
  trackDigestion = false,
  trackWater = false,
  fiberMinimum = null as number | null,
  trackMacros = true,
  plannedToday = false,
  plannedTea = false,
  noBreakfastEaten = false,
} = {}) {
  const backend = createMemoryBackend();
  if (noBreakfastEaten)
    for (const f of await backend.food.load(today))
      if (f.meal === Meal.Breakfast) await backend.food.remove(f.id);
  if (plannedToday)
    await backend.food.add(today, {
      id: 'planned-oats',
      name: 'Planned oats',
      meal: Meal.Breakfast,
      servings: 1,
      servingLabel: '1 cup',
      calories: 300,
      protein: 10,
      carbs: 54,
      fat: 5,
      tier: 1,
      planned: true,
    });
  if (plannedTea)
    await backend.food.add(today, {
      id: 'planned-tea',
      name: 'Planned tea',
      meal: Meal.Breakfast,
      servings: 1,
      servingLabel: '1 mug',
      calories: 5,
      protein: 0,
      carbs: 1,
      fat: 0,
      tier: 1,
      planned: true,
    });
  if (trackDigestion) {
    await backend.digestion.add({
      id: 'd1',
      day: today,
      rating: 4,
      loggedAt: `${today}T07:30:00`,
    });
    await backend.digestion.add({
      id: 'd2',
      day: addDays(today, -3),
      rating: 2,
      loggedAt: `${addDays(today, -3)}T07:30:00`,
    });
  }
  if (trackFiber)
    await backend.food.add(today, {
      id: 'oats',
      name: 'Oats',
      meal: Meal.Breakfast,
      servings: 1,
      servingLabel: '1 cup',
      calories: 300,
      protein: 10,
      carbs: 54,
      fat: 5,
      fiber: 8,
      tier: 1,
    });
  // Tips wait for the setup wizard, so tests that want them have finished it (and Today's).
  if (
    checkInAfterMeals ||
    withTips ||
    trackFiber ||
    fiberOff ||
    trackDigestion ||
    trackWater
  )
    await backend.settings.save({
      ...initialSettings,
      checkInAfterMeals,
      trackFiber: !fiberOff,
      trackDigestion,
      trackWater,
      fiberMinimum,
      trackMacros,
      onboarding: withTips
        ? { ...Onboarding.DONE, tipsSeen: [...Tips.TODAY] }
        : initialSettings.onboarding,
    });
  const viewed: { current: ViewedDay | null } = { current: null };
  const ui = render(
    <SafeAreaProvider initialMetrics={metrics}>
      <ToastProvider>
        <SettingsProvider repo={backend.settings}>
          <WaypointsProvider repo={backend.waypoints}>
            <ViewedDayProvider>
              <FoodProvider repo={backend.food}>
                <WaterProvider repo={backend.water}>
                  <MealCheckInsProvider repo={backend.mealCheckIns}>
                    <DigestionProvider repo={backend.digestion}>
                      <Grab into={viewed} />
                      <FoodScreen />
                    </DigestionProvider>
                  </MealCheckInsProvider>
                </WaterProvider>
              </FoodProvider>
            </ViewedDayProvider>
          </WaypointsProvider>
        </SettingsProvider>
      </ToastProvider>
    </SafeAreaProvider>,
  );
  await waitFor(() =>
    expect(ui.getAllByText('Add food').length).toBeGreaterThan(0),
  );
  const view = async (day: string) => {
    await act(async () => viewed.current!.setDay(day));
    await waitFor(() => expect(ui.getByText(formatLongDate(day))).toBeTruthy());
  };
  return { ...ui, view };
}

describe('FoodScreen', () => {
  it('shows today with everything editable and no way "back"', async () => {
    const ui = await open();
    expect(ui.getByText(formatLongDate(today))).toBeTruthy();
    expect(ui.queryByText('Back to today')).toBeNull();
    expect(ui.getAllByText('Save as meal').length).toBeGreaterThan(0);
  });

  it('lets yesterday be filled in', async () => {
    const ui = await open();
    await ui.view(addDays(today, -1));
    await waitFor(() =>
      expect(ui.getAllByText('Add food').length).toBeGreaterThan(0),
    );
    expect(ui.getByText('Back to today')).toBeTruthy();
  });

  it('shows an earlier day read-only, and goes back to today', async () => {
    const ui = await open();
    await ui.view(addDays(today, -3));
    await waitFor(() =>
      expect(ui.getByText('Greek yogurt with berries')).toBeTruthy(),
    );
    expect(ui.queryByText('Add food')).toBeNull();
    expect(ui.queryByText('Save as meal')).toBeNull();
    expect(ui.queryByText('Other')).toBeNull(); // water can't be added either
    // An earlier day can still be copied into a plan.
    expect(ui.getAllByText('Copy to another day').length).toBeGreaterThan(0);
    expect(ui.getByText("Copy this day's food")).toBeTruthy();

    fireEvent.press(ui.getByText('Back to today'));
    await waitFor(() =>
      expect(ui.getAllByText('Add food').length).toBeGreaterThan(0),
    );
    expect(ui.getByText(formatLongDate(today))).toBeTruthy();
  });

  it('steps between days with the arrows, forward into the days ahead', async () => {
    const ui = await open();
    fireEvent.press(ui.getByLabelText('Next day'));
    await waitFor(() =>
      expect(ui.getByText(formatLongDate(addDays(today, 1)))).toBeTruthy(),
    );
    fireEvent.press(ui.getByText('Back to today'));
    await waitFor(() =>
      expect(ui.getByText(formatLongDate(today))).toBeTruthy(),
    );

    fireEvent.press(ui.getByLabelText('Previous day'));
    await waitFor(() =>
      expect(ui.getByText(formatLongDate(addDays(today, -1)))).toBeTruthy(),
    );
    expect(ui.getByText('Back to today')).toBeTruthy();

    fireEvent.press(ui.getByLabelText('Next day'));
    await waitFor(() =>
      expect(ui.getByText(formatLongDate(today))).toBeTruthy(),
    );
  });

  it('shows no fiber once it is switched off', async () => {
    const ui = await open({ fiberOff: true });
    expect(ui.queryByText(/^Fiber/)).toBeNull();
  });

  it('shows no digestion until it is tracked', async () => {
    const ui = await open();
    expect(ui.queryByText('Digestion')).toBeNull();
  });

  it('lists the day’s digestion with a way to log one, once it is tracked', async () => {
    const ui = await open({ trackDigestion: true });
    expect(ui.getByText('Digestion')).toBeTruthy();
    expect(ui.getByText('Good')).toBeTruthy();
    expect(ui.getByText('7:30 am · 4 of 5')).toBeTruthy();
    expect(ui.getByText('Log another')).toBeTruthy();
  });

  it('shows an earlier day’s digestion read-only', async () => {
    const ui = await open({ trackDigestion: true });
    await ui.view(addDays(today, -3));
    await waitFor(() => expect(ui.getByText('Hard going')).toBeTruthy());
    expect(ui.queryByText('Log another')).toBeNull();
  });

  it('measures the fiber eaten against the daily minimum, like protein', async () => {
    const ui = await open({ trackFiber: true, fiberMinimum: 30 });
    // The other foods logged that day have no fiber figure, so 8 g is a floor.
    expect(ui.getByText('Fiber')).toBeTruthy();
    expect(ui.getByText(/^8\+ of 30 g$/)).toBeTruthy();
    // The minimum and missing figures are explained in the macros note, not on the row.
    expect(ui.queryByText(/\(min\)/)).toBeNull();
    expect(ui.queryByText(/27%/)).toBeNull();
    fireEvent.press(ui.getByLabelText('About your macro targets'));
    await waitFor(() =>
      expect(ui.getByText(/Many foods don't list fiber/)).toBeTruthy(),
    );
  });

  it('sets the fiber minimum from the calorie target until one is chosen', async () => {
    const ui = await open({ trackFiber: true });
    // 2,100 calories at 14 g per 1,000.
    expect(ui.getByText(/^8\+ of 29 g$/)).toBeTruthy();
  });

  it('shows no fiber while macros are off: it is one of them', async () => {
    const ui = await open({ trackFiber: true, trackMacros: false });
    expect(ui.queryByText(/^Fiber/)).toBeNull();
  });

  it('shows food planned for today dimmed, with a way to mark it eaten', async () => {
    const ui = await open({ plannedToday: true });
    expect(ui.getByText('Planned · 1 cup')).toBeTruthy();
    fireEvent.press(ui.getByLabelText('Mark Planned oats as eaten'));
    await waitFor(() =>
      expect(ui.queryByLabelText('Mark Planned oats as eaten')).toBeNull(),
    );
    expect(ui.getByText('Planned oats')).toBeTruthy();
    expect(ui.queryByText('Planned · 1 cup')).toBeNull();
  });

  it('marks a whole planned meal eaten with one tap', async () => {
    const ui = await open({ plannedToday: true, plannedTea: true });
    fireEvent.press(ui.getByLabelText('Mark all planned breakfast as eaten'));
    await waitFor(() => expect(ui.queryByText('Planned · 1 cup')).toBeNull());
    expect(ui.queryByText('Planned · 1 mug')).toBeNull();
    expect(ui.queryByText('Ate all')).toBeNull();
  });

  it('offers no "Ate all" for a single planned food', async () => {
    const ui = await open({ plannedToday: true });
    expect(ui.queryByText('Ate all')).toBeNull();
  });

  it('offers no "nothing today" for a meal with food planned in it', async () => {
    const ui = await open({ noBreakfastEaten: true });
    expect(ui.getByText('No breakfast today')).toBeTruthy();
    const planned = await open({ noBreakfastEaten: true, plannedToday: true });
    expect(planned.getByText('Planned oats')).toBeTruthy();
    expect(planned.queryByText('No breakfast today')).toBeNull();
  });

  it('plans a day ahead: a note, a way to add food, and nothing to skip', async () => {
    const ui = await open();
    await ui.view(addDays(today, 2));
    expect(
      ui.getByText(
        'Planning ahead. Planned food counts toward nothing until you mark it eaten on the day.',
      ),
    ).toBeTruthy();
    expect(ui.getAllByText('Add food').length).toBeGreaterThan(0);
    expect(ui.queryByText(/^No breakfast/)).toBeNull();
    expect(ui.queryByText('Ate all')).toBeNull();
  });

  it('keeps water in a sheet opened from the header, not in the list', async () => {
    const none = await open();
    expect(none.queryByLabelText(/^Water:/)).toBeNull();
    const ui = await open({ trackWater: true });
    expect(ui.queryByText('Other')).toBeNull();
    fireEvent.press(ui.getByLabelText(/^Water: 0 oz of 64 oz/));
    await waitFor(() => expect(ui.getByText('Other')).toBeTruthy());
  });

  it('offers no water on a day ahead', async () => {
    const ui = await open({ trackWater: true });
    await ui.view(addDays(today, 2));
    expect(ui.queryByLabelText(/^Water:/)).toBeNull();
  });

  it('offers no meal check-in until it is turned on', async () => {
    const ui = await open();
    expect(ui.queryByText('How was it?')).toBeNull();
  });

  it('offers a check-in under each meal with food once it is on', async () => {
    const ui = await open({ checkInAfterMeals: true });
    await waitFor(() =>
      expect(ui.getAllByText('How was it?').length).toBeGreaterThan(0),
    );
  });

  it('tips only what applies: with every core meal logged, just the swipe', async () => {
    const ui = await open({ withTips: true });
    expect(
      await ui.findByText(/Swipe a food left/, {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(ui.getByText('1 of 1')).toBeTruthy();
    expect(ui.queryByText(/counts toward a full log/)).toBeNull();

    await act(async () => fireEvent.press(ui.getByText('Got it')));
    expect(ui.queryByText(/Swipe a food left/)).toBeNull();
  });
});
