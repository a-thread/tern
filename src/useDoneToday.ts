import { useRef } from 'react';

import { useDayKey } from '@shared/hooks/useDayKey';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useActivity } from './domain/activity/ActivityContext';
import { useFood } from './domain/food/FoodContext';
import { useMedication } from './domain/medication/MedicationContext';
import { useMood } from './domain/mood/MoodContext';
import { useUnwellDays } from './domain/unwell-days/UnwellDaysContext';
import type { DoneToday } from './domain/settings/models/reminderQuiet';
import { useWater } from './domain/water/WaterContext';
import { useWeight } from './domain/weight/WeightContext';
import { useTodayItems } from './today/hooks/useTodayItems';
import { remindersDone } from './today/models/remindersDone';

/** Today's completed goals, from the same items Today shows, and whether their data is loaded. */
export function useDoneToday(): { done: DoneToday; ready: boolean } {
  const { isToday } = useViewedDay();
  const today = useDayKey();
  const activity = useActivity();
  const unwell = useUnwellDays();
  const food = useFood();
  const weight = useWeight();
  const water = useWater();
  const mood = useMood();
  const meds = useMedication();
  const fromItems = remindersDone(useTodayItems());

  // Food, water and mood follow the viewed day, so while a past day shows, today's last values stand.
  const viewed = useRef({
    meals: false,
    lunch: false,
    dinner: false,
    water: false,
    mood: false,
  });
  if (isToday) {
    const { meals, lunch, dinner, water: drank, mood: checkedIn } = fromItems;
    viewed.current = { meals, lunch, dinner, water: drank, mood: checkedIn };
  }

  const done: DoneToday = {
    // An unwell day is as quiet as a rest day; medication reminders still fire on both.
    rest: activity.todayIsRest || unwell.todayIsUnwell,
    quietAhead: [...unwell.days].filter((d) => d > today).sort(),
    ...viewed.current,
    weighIn: fromItems.weighIn,
    medications: fromItems.medications,
  };
  const ready =
    activity.ready &&
    unwell.ready &&
    food.ready &&
    weight.ready &&
    water.ready &&
    mood.ready &&
    meds.ready;
  return { done, ready };
}
