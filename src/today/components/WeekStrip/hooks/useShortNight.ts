import { useDayKey } from '@shared/hooks/useDayKey';
import { useSleep } from '@/domain/sleep/SleepContext';
import { isNap } from '@/domain/sleep/models/isNap';

const SHORT_NIGHT_MINUTES = 5 * 60;

/** Last night was under 5 hours, so the rest-day link can say so. */
export function useShortNight(): boolean {
  const { enabled, nights, quietHours } = useSleep();
  const night = nights[useDayKey()];
  if (!enabled || !night?.times || isNap(night, quietHours)) return false;
  return night.times.asleepMinutes < SHORT_NIGHT_MINUTES;
}
