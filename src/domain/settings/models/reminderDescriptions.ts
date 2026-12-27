import { Frequency } from '@shared/models/frequency';
import { t } from '@shared/i18n/i18n';
import { type ReminderConfig, Reminders, ReminderKey } from './reminder';
import { clockTime } from '@shared/utils/date';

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
      minutes: clockTime(c.mealLog.midday),
      minutes2: clockTime(c.mealLog.evening),
    }),
    eat: t('domain.reminderPlan.and', {
      minutes: clockTime(c.eat.midday),
      minutes2: clockTime(c.eat.evening),
    }),
    weighIn:
      weighInFrequency === Frequency.Daily
        ? t('domain.reminderPlan.everyDay', {
            minutes: clockTime(c.weighIn.at),
          })
        : `${weekdayPlural(c.weighIn.weekday)}, ${clockTime(c.weighIn.at)}`,
    mood: t('domain.reminderPlan.everyDay', {
      minutes: clockTime(c.mood.at),
    }),
    streak: t('domain.reminderPlan.anEveningNudgeIf'),
    water: t('domain.reminderPlan.everyHoursTo', {
      count: c.water.everyHours,
      minutes: clockTime(c.water.start),
      minutes2: clockTime(c.water.end),
    }),
  };
}
