import { Frequency } from '@shared/models/frequency';
import { t } from '@shared/i18n/i18n';
import { type ReminderConfig, Reminders, ReminderKey } from './reminder';
import { formatMinutes } from './reminderTimes';

const WEEKDAYS_PLURAL = [
  t('domain.reminderPlan.sundays'),
  t('domain.reminderPlan.mondays'),
  t('domain.reminderPlan.tuesdays'),
  t('domain.reminderPlan.wednesdays'),
  t('domain.reminderPlan.thursdays'),
  t('domain.reminderPlan.fridays'),
  t('domain.reminderPlan.saturdays'),
];
export const weekdayPlural = (weekday: number) => WEEKDAYS_PLURAL[weekday - 1];

/** Format reminder schedules for Settings. */
export function describeReminders(
  c: ReminderConfig,
  weighInFrequency: Frequency = Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
): Record<ReminderKey, string> {
  return {
    meals: t('domain.reminderPlan.and', {
      minutes: formatMinutes(c.mealLog.midday),
      minutes2: formatMinutes(c.mealLog.evening),
    }),
    eat: t('domain.reminderPlan.and', {
      minutes: formatMinutes(c.eat.midday),
      minutes2: formatMinutes(c.eat.evening),
    }),
    weighIn:
      weighInFrequency === Frequency.Daily
        ? t('domain.reminderPlan.everyDay', {
            minutes: formatMinutes(c.weighIn.at),
          })
        : `${weekdayPlural(c.weighIn.weekday)}, ${formatMinutes(c.weighIn.at)}`,
    mood: t('domain.reminderPlan.everyDay', {
      minutes: formatMinutes(c.mood.at),
    }),
    streak: t('domain.reminderPlan.anEveningNudgeIf'),
    water: t('domain.reminderPlan.everyHoursTo', {
      count: c.water.everyHours,
      minutes: formatMinutes(c.water.start),
      minutes2: formatMinutes(c.water.end),
    }),
  };
}
