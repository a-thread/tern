import { Frequency } from '@shared/models/frequency';
import { MealMessages } from './mealMessages';
import { t } from '@shared/i18n/i18n';
import {
  type ReminderConfig,
  Reminders,
  ReminderKey,
  type PlannedReminder,
  medicationReminderId,
  waterReminderId,
  type PlanExtras,
} from './reminder';
import { waterTimes } from './reminderTimes';

/** Pending notification limits. iOS keeps only the 64 soonest. */
export class NotificationLimits {
  static readonly IOS_PENDING = 64;
  /** Reserved for separately scheduled streak alerts. */
  static readonly STREAK_RESERVE = 4;
  /** And for the trial-ending reminder, which may be weeks out. */
  static readonly TRIAL_RESERVE = 1;
  /** Triggers needed to silence a repeating reminder for a rest day. */
  static readonly REST_DAY_TRIGGERS = 7;
}

/** Maximum rotation schedule length within the notification limit and streak reserve. */
export function rotationDays(
  plan: readonly PlannedReminder[],
  limit: number,
  maxDays: number,
  quiet?: (r: PlannedReminder) => boolean,
): number {
  const rotating = plan.filter((r) => r.variants).length;
  if (rotating === 0) return maxDays;
  const fixed = plan
    .filter((r) => !r.variants)
    .reduce(
      (n, r) => n + (quiet?.(r) ? NotificationLimits.REST_DAY_TRIGGERS : 1),
      0,
    );
  const budget =
    limit -
    NotificationLimits.STREAK_RESERVE -
    NotificationLimits.TRIAL_RESERVE -
    fixed;
  return Math.max(1, Math.min(maxDays, Math.floor(budget / rotating)));
}

const at = (minutes: number) => ({
  hour: Math.floor(minutes / 60),
  minute: minutes % 60,
});

/** Build reminders for this configuration. */
export function planReminders(
  c: ReminderConfig,
  {
    weighInFrequency = Reminders.DEFAULT_WEIGH_IN_FREQUENCY,
    medications = [],
    trackWater = false,
    trackMood = false,
    trackWeight = true,
    trackFood = true,
  }: PlanExtras = {},
): PlannedReminder[] {
  const plan: PlannedReminder[] = [];
  if (trackFood && c.mealLog.on) {
    plan.push(
      {
        id: Reminders.MIDDAY_MEALS_ID,
        key: ReminderKey.Meals,
        title: MealMessages.LUNCH_MESSAGES[0].title,
        body: MealMessages.LUNCH_MESSAGES[0].body,
        variants: MealMessages.LUNCH_MESSAGES,
        ...at(c.mealLog.midday),
      },
      {
        id: Reminders.EVENING_MEALS_ID,
        key: ReminderKey.Meals,
        title: MealMessages.DINNER_MESSAGES[0].title,
        body: MealMessages.DINNER_MESSAGES[0].body,
        variants: MealMessages.DINNER_MESSAGES,
        ...at(c.mealLog.evening),
      },
    );
  }
  if (!trackFood && c.eat.on) {
    plan.push(
      {
        id: Reminders.MIDDAY_EAT_ID,
        key: ReminderKey.Eat,
        title: MealMessages.EAT_MIDDAY_MESSAGES[0].title,
        body: MealMessages.EAT_MIDDAY_MESSAGES[0].body,
        variants: MealMessages.EAT_MIDDAY_MESSAGES,
        ...at(c.eat.midday),
      },
      {
        id: Reminders.EVENING_EAT_ID,
        key: ReminderKey.Eat,
        title: MealMessages.EAT_EVENING_MESSAGES[0].title,
        body: MealMessages.EAT_EVENING_MESSAGES[0].body,
        variants: MealMessages.EAT_EVENING_MESSAGES,
        ...at(c.eat.evening),
      },
    );
  }
  if (trackWeight && c.weighIn.on) {
    const daily = weighInFrequency === Frequency.Daily;
    plan.push({
      id: Reminders.WEIGH_IN_ID,
      key: ReminderKey.WeighIn,
      title: daily
        ? t('domain.reminderPlan.dailyWeighIn')
        : t('domain.reminderPlan.weeklyWeighIn'),
      body: daily
        ? t('domain.reminderPlan.todaysWeighInWhenever')
        : t('domain.reminderPlan.thisWeeksWeighIn'),
      ...(daily ? {} : { weekday: c.weighIn.weekday }),
      ...at(c.weighIn.at),
    });
  }
  if (trackWater && c.water.on) {
    waterTimes(c.water).forEach((minutes, i) => {
      plan.push({
        id: waterReminderId(i),
        key: ReminderKey.Water,
        title: t('domain.reminderPlan.water'),
        body: t('domain.reminderPlan.aGlassOfWater'),
        ...at(minutes),
      });
    });
  }
  if (trackMood && c.mood.on) {
    plan.push({
      id: Reminders.MOOD_ID,
      key: ReminderKey.Mood,
      title: t('domain.reminderPlan.moodCheckIn'),
      body: t('domain.reminderPlan.howAreYouFeeling'),
      ...at(c.mood.at),
    });
  }
  for (const m of medications) {
    if (!m.remind) continue;
    plan.push({
      id: medicationReminderId(m.id),
      key: 'medication',
      title: t('domain.reminderPlan.medication'),
      body: t('domain.reminderPlan.timeForWheneverYoure', { name: m.name }),
      ...(m.frequency === Frequency.Weekly ? { weekday: m.weekday } : {}),
      ...at(m.at),
    });
  }
  return plan;
}
