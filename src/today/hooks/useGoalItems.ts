import { useActivity } from '../../domain/activity/ActivityContext';
import { useMovement } from '../../domain/movement/MovementContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { formatNumber } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';

/** The day's goal, once reached by steps or by movement. */
export function useGoalItems(): TodayItem[] {
  const { day, isToday } = useViewedDay();
  const { settings } = useSettings();
  const { todaySteps, days, stepsReadable } = useActivity();
  const movement = useMovement();

  const record = days.find((d) => d.day === day);
  const steps = isToday ? todaySteps : (record?.steps ?? 0);
  // The day's own goal: a past day keeps the one it had, and today's may be eased.
  const stepGoal = record?.goal ?? settings.stepGoal;
  const stepsReached = steps / stepGoal >= 1;
  // A goal day reached by movement rather than steps.
  const movedToGoal = isToday
    ? movement.enabled &&
      !stepsReached &&
      movement.todayGoalMinutes >= settings.movementGoalMinutes
    : (record?.movedToGoal ?? false);

  return [
    {
      id: TrackerId.Goal,
      key: 'goal',
      order: TrackerOrder.GOAL,
      doneForReminders: false,
      done:
        stepsReached || movedToGoal
          ? {
              title: movedToGoal
                ? t('today.doneList.movementGoalReached')
                : t('today.doneList.stepGoalReached'),
              sub: stepsReadable
                ? t('today.doneList.steps', { steps: formatNumber(steps) })
                : undefined,
              brief: movedToGoal
                ? t('today.doneList.movementGoalBrief')
                : t('today.doneList.stepGoalBrief'),
              chevron: true,
              onPress: ({ navigation }) =>
                navigation.navigate('Tabs', { screen: 'Trends' }),
            }
          : undefined,
    },
  ];
}
