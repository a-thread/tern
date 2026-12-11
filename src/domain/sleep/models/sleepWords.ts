import { clockTime } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import type { SleepTimes } from './sleepNight';

/** "7 h 20 m", "8 h" or "45 min". */
export function sleepLength(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (!hours) return t('domain.sleep.lengthMinutes', { minutes: rest });
  return rest
    ? t('domain.sleep.length', {
        hours,
        minutes: String(rest).padStart(2, '0'),
      })
    : t('domain.sleep.lengthHours', { hours });
}

const clockOf = (iso: string) => {
  const d = new Date(iso);
  return clockTime(d.getHours() * 60 + d.getMinutes());
};

/** "11:05 pm to 6:40 am". */
export const bedToWake = (times: SleepTimes) =>
  t('domain.sleep.fromTo', {
    from: clockOf(times.bedAt),
    to: clockOf(times.wakeAt),
  });
