import { Frequency } from '@shared/models/frequency';
import { parseDayKey } from '@shared/utils/date';
import {
  isLoggedToday,
  type WeightEntry,
} from '../../domain/weight/models/weightEntry';

/** How often the person weighs in. */
export type WeighInPlan = { frequency: Frequency; weekday: number };

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** Late on `day`: the moment a past day is judged from (every meal's time has come). */
export function lateOn(day: string): Date {
  const d = parseDayKey(day);
  d.setHours(21);
  return d;
}

/** Weekly: the chosen weekday (1 = Sunday), or a week since the last; with none yet, only the weekday. */
export function weighInDue(
  lastWeight: WeightEntry | undefined,
  now: Date,
  { frequency, weekday }: WeighInPlan,
): boolean {
  if (lastWeight && isLoggedToday(lastWeight.loggedAt, now)) return false;
  if (frequency === Frequency.Daily) return true;
  if (now.getDay() + 1 === weekday) return true;
  if (!lastWeight) return false;
  const daysSince = Math.round(
    (startOfDay(now) - startOfDay(new Date(lastWeight.loggedAt))) / 86_400_000,
  );
  return daysSince >= 7;
}
