import { act, renderHook, waitFor } from '@testing-library/react-native';

import { addDays, weekStartKey } from '@shared/utils/date';
import { Meal } from '../models/foodEntry';
import { mockPlus } from '../../subscription/subscription.mock';
import { useAdaptiveTarget } from './useAdaptiveTarget';
import { TargetAccess, TargetNote, TargetPrompt } from '../models/targetPrompt';
import { Aim } from '../../settings/models/aim';
import { EnergyStatus } from '../models/energyBalance';

jest.mock(
  '../../subscription/SubscriptionContext',
  () =>
    jest.requireActual('../../subscription/subscription.mock')
      .subscriptionContextMock,
);
const TODAY = '2026-10-29';

const mockUpdate = jest.fn();
let mockSettings: Record<string, unknown>;
jest.mock('@shared/hooks/useDayKey', () => ({ useDayKey: () => '2026-10-29' }));
jest.mock('../../settings/SettingsContext', () => ({
  useSettings: () => ({ settings: mockSettings, updateSettings: mockUpdate }),
}));

// Three weeks of 2,050 a day while the trend falls 1.2 lb: a burn of about 2,250.
const mockFood: Record<
  string,
  { meal: Meal; calories: number; servings: number }[]
> = {};
for (let i = 1; i <= 30; i++) {
  mockFood[addDays(TODAY, -i)] = [
    { meal: Meal.Breakfast, calories: 615, servings: 1 },
    { meal: Meal.Lunch, calories: 615, servings: 1 },
    { meal: Meal.Dinner, calories: 820, servings: 1 },
  ];
}
const mockWeights = Array.from({ length: 45 }, (_, k) => {
  const i = 45 - k;
  return {
    id: `w${i}`,
    lb: 170 + (1.2 / 21) * (i - 1),
    loggedAt: `${addDays(TODAY, -i)}T12:00:00`,
  };
}).reverse();
let mockReadFails = false;
// Stable functions, like the real context's callbacks: new ones each render would reload forever.
const mockFoodContext = {
  foodLog: [],
  loadHistory: async () => {
    if (mockReadFails) throw new Error('offline');
    return mockFood;
  },
  loadSkippedHistory: async () => ({}),
};
jest.mock('../FoodContext', () => ({ useFood: () => mockFoodContext }));
// A fresh set only when the test sets one, so the hook sees a stable value between renders.
let mockUnwell = new Set<string>();
jest.mock('../../unwell-days/UnwellDaysContext', () => ({
  useUnwellDays: () => ({ days: mockUnwell }),
}));
jest.mock('../../weight/WeightContext', () => ({
  useWeight: () => ({ weightEntries: mockWeights }),
}));

beforeEach(() => {
  mockPlus.active = true;
  mockReadFails = false;
  mockUnwell = new Set<string>();
  mockUpdate.mockReset();
  mockSettings = {
    trackFood: true,
    trackCalories: true,
    showCalories: true,
    onboarding: { estimateOfferHidden: false },
    trackWeight: true,
    adaptTarget: true,
    aim: Aim.LoseSlowly,
    calorieTarget: 2100,
    macroTargets: { protein: 131, carbs: 263, fat: 58 },
    lastSuggestionWeek: null,
  };
});

/** Renders the hook and lets its history load finish inside act. */
async function settle() {
  const hook = renderHook(() => useAdaptiveTarget());
  await act(async () => {});
  return hook;
}

describe('useAdaptiveTarget', () => {
  it('estimates the burn and offers a target for the aim', async () => {
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    expect(result.current.suggestion).toBe(2000);
    expect(result.current.prompt).toBe(TargetPrompt.Suggestion);
  });

  it('leaves unwell days, and the two after, out of the estimate', async () => {
    const base = await settle();
    await waitFor(() =>
      expect(base.result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    const full =
      base.result.current.estimate?.status === EnergyStatus.Ready
        ? base.result.current.estimate.loggedDays
        : 0;
    mockUnwell = new Set([addDays(TODAY, -10)]);
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    const used =
      result.current.estimate?.status === EnergyStatus.Ready
        ? result.current.estimate.loggedDays
        : 0;
    expect(used).toBe(full - 3);
  });

  it('offers nothing while unwell or in the two days after, and again later', async () => {
    mockUnwell = new Set([addDays(TODAY, -2)]);
    const during = await settle();
    await waitFor(() =>
      expect(during.result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    expect(during.result.current.note).toBe(TargetNote.None);
    expect(during.result.current.prompt).toBe(TargetPrompt.None);

    mockUnwell = new Set([addDays(TODAY, -3)]);
    const after = await settle();
    await waitFor(() =>
      expect(after.result.current.prompt).toBe(TargetPrompt.Suggestion),
    );
  });

  it('uses the suggestion: new target, macros rescaled, and no more offers this week', async () => {
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.prompt).toBe(TargetPrompt.Suggestion),
    );
    act(() => result.current.apply());
    expect(mockUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        calorieTarget: 2000,
        lastSuggestionWeek: weekStartKey(TODAY),
      }),
    );
    const { macroTargets } = mockUpdate.mock.calls[0][0];
    expect(macroTargets.protein).toBeLessThan(131);
  });

  it('suggests nothing to someone who hides calorie counts', async () => {
    mockSettings.showCalories = false;
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    expect(result.current.prompt).toBe(TargetPrompt.None);
  });

  it('says when the log could not be read, and reads it again on retry', async () => {
    jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
    mockReadFails = true;
    const { result } = await settle();
    expect(result.current.failed).toBe(true);
    expect(result.current.estimate).toBeNull();

    mockReadFails = false;
    await act(async () => result.current.retry());
    expect(result.current.failed).toBe(false);
    expect(result.current.estimate?.status).toBe(EnergyStatus.Ready);
  });

  it('holds off after "Not now" until next week', async () => {
    mockSettings.lastSuggestionWeek = weekStartKey(TODAY);
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.estimate?.status).toBe(EnergyStatus.Ready),
    );
    expect(result.current.prompt).toBe(TargetPrompt.None);
    expect(result.current.suggestion).toBeNull();
  });

  it('turns suggestions off without touching the target', async () => {
    const { result } = await settle();
    await waitFor(() =>
      expect(result.current.prompt).toBe(TargetPrompt.Suggestion),
    );
    act(() => result.current.turnOff());
    expect(mockUpdate).toHaveBeenCalledWith({
      adaptTarget: false,
      onboarding: { estimateOfferHidden: true },
    });
  });

  it('does nothing while off, and is unavailable without weight tracking', async () => {
    mockSettings.adaptTarget = false;
    const off = renderHook(() => useAdaptiveTarget());
    expect(off.result.current.access).toBe(TargetAccess.Off);
    expect(off.result.current.estimate).toBeNull();

    mockSettings = { ...mockSettings, adaptTarget: true, trackWeight: false };
    const noWeight = renderHook(() => useAdaptiveTarget());
    expect(noWeight.result.current.access).toBe(TargetAccess.NotTracked);
    expect(noWeight.result.current.prompt).toBe(TargetPrompt.None);
  });
});

describe('useAdaptiveTarget without Tern Plus', () => {
  beforeEach(() => {
    mockPlus.active = false;
  });

  it('offers no target, but says the log could power one', async () => {
    const { result } = await settle();
    expect(result.current.access).toBe(TargetAccess.Locked);
    expect(result.current.prompt).toBe(TargetPrompt.Offer);
  });

  it('stops working it out once the offer is turned down', async () => {
    mockSettings.onboarding = { estimateOfferHidden: true };
    const { result } = await settle();
    expect(result.current.estimate).toBeNull();
    expect(result.current.prompt).toBe(TargetPrompt.None);
  });

  it('stays quiet for someone unwell', async () => {
    mockUnwell = new Set([TODAY]);
    const { result } = await settle();
    expect(result.current.prompt).toBe(TargetPrompt.None);
  });

  it('stays quiet for someone already eating little', async () => {
    const usual = { ...mockFood };
    for (const day of Object.keys(mockFood)) {
      mockFood[day] = usual[day].map((f) => ({ ...f, calories: 400 }));
    }
    const { result } = await settle();
    expect(result.current.estimate?.status).toBe(EnergyStatus.Ready);
    expect(result.current.prompt).toBe(TargetPrompt.None);
    Object.assign(mockFood, usual);
  });

  it('stays quiet for someone who hides calories', async () => {
    mockSettings.showCalories = false;
    const { result } = await settle();
    expect(result.current.prompt).toBe(TargetPrompt.None);
  });
});

describe('useAdaptiveTarget with Plus and the target off', () => {
  it('says the log could power it', async () => {
    mockSettings.adaptTarget = false;
    const { result } = await settle();
    expect(result.current.prompt).toBe(TargetPrompt.Offer);
  });
});
