import { useMovement } from '../../domain/movement/MovementContext';
import {
  entriesOn,
  isFromHealthApp,
  movementSummary,
} from '../../domain/movement/models/movementEntry';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { healthAppName } from '@shared/utils/healthApp';
import { t } from '@shared/i18n/i18n';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';

/** The day's movement, once there is any. */
export function useMovementItems(): TodayItem[] {
  const { day, editable } = useViewedDay();
  const movement = useMovement();
  const onDay = entriesOn(movement.entries, day);
  const summary = movementSummary(onDay);
  return [
    {
      id: TrackerId.Movement,
      key: 'movement',
      order: TrackerOrder.MOVEMENT,
      doneForReminders: false,
      done: onDay.length
        ? {
            title: t('today.doneList.moved', { movementSummary: summary }),
            sub: onDay.some((e) => isFromHealthApp(e.source))
              ? t('today.doneList.includesWorkoutsFrom', {
                  healthAppName: healthAppName(),
                })
              : editable
                ? t('today.doneList.addMoreOrChange')
                : undefined,
            brief: t('today.doneList.movedBrief', { movementSummary: summary }),
            chevron: editable,
            onPress: editable
              ? ({ navigation }) => navigation.navigate('LogMovement', { day })
              : undefined,
          }
        : undefined,
    },
  ];
}
