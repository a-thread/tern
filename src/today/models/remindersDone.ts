import { Meal } from '../../domain/food/models/foodEntry';
import type { DoneToday } from '../../domain/settings/models/reminderQuiet';
import { TrackerId, type TrackerStatus } from './tracker';

/** What today's items say is done, in the shape reminders read (rest days come from elsewhere). */
export function remindersDone(
  items: readonly TrackerStatus[],
): Omit<DoneToday, 'rest' | 'quietAhead'> {
  const done = (id: TrackerId, subject?: string) =>
    items.some(
      (i) => i.id === id && i.subject === subject && i.doneForReminders,
    );
  return {
    meals: done(TrackerId.Meals),
    lunch: done(TrackerId.Meals, Meal.Lunch),
    dinner: done(TrackerId.Meals, Meal.Dinner),
    weighIn: done(TrackerId.Weight),
    water: done(TrackerId.Water),
    mood: done(TrackerId.CheckIn),
    medications: items
      .filter((i) => i.id === TrackerId.Medication && i.doneForReminders)
      .map((i) => i.subject ?? '')
      .sort(),
  };
}
