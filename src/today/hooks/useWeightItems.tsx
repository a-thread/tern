import React from 'react';

import { useSettings } from '../../domain/settings/SettingsContext';
import { useUnits } from '../../domain/settings/hooks/useUnits';
import { useWeight } from '../../domain/weight/WeightContext';
import {
  formatLoggedAt,
  isLoggedOn,
  isLoggedToday,
} from '../../domain/weight/models/weightEntry';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayKey } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { UndoWord } from '../components/UndoWord/UndoWord';
import { lateOn, weighInDue } from '../models/weighIn';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { DoneRow, TodayItem } from './todayItem';

/** The weigh-in when it's due, and the weigh-in (or its skip) once done. */
export function useWeightItems(): TodayItem[] {
  const { day, isToday, editable } = useViewedDay();
  const today = useDayKey();
  const { weightEntries, isWeighInSkipped, setWeighInSkipped } = useWeight();
  const { settings } = useSettings();
  const { formatWeight } = useUnits();
  const tracked = settings.trackWeight;

  // The latest weigh-in as of the day (entries are newest first).
  const lastWeight = isToday
    ? weightEntries[0]
    : weightEntries.find((e) => dayKey(new Date(e.loggedAt)) <= day);
  const now = isToday ? new Date() : lateOn(day);
  // Only meaningful while weight is tracked and nothing was weighed in that day.
  const skipped = tracked && isWeighInSkipped(day);
  // With weight off, a weigh-in logged earlier doesn't show in the day's lists.
  const weighedIn =
    tracked && lastWeight && isLoggedToday(lastWeight.loggedAt, now)
      ? lastWeight
      : null;
  const due =
    tracked &&
    editable &&
    !skipped &&
    weighInDue(lastWeight, now, {
      frequency: settings.weighInFrequency,
      weekday: settings.reminders.weighIn.weekday,
    });

  const done: DoneRow | undefined = weighedIn
    ? {
        title: t('today.doneList.weighedIn'),
        sub: `${formatWeight(weighedIn.lb)}, ${formatLoggedAt(weighedIn.loggedAt)}`,
        brief: t('today.doneList.weighedInBrief', {
          weight: formatWeight(weighedIn.lb),
        }),
        chevron: editable,
        onPress: editable
          ? ({ navigation }) => navigation.navigate('LogWeight')
          : undefined,
      }
    : skippedRow();
  function skippedRow(): DoneRow | undefined {
    if (!skipped) return undefined;
    return {
      title: t('today.doneList.skippedWeighIn'),
      brief: t('today.doneList.skippedWeighInBrief'),
      // Mirrors "Skip" on the Log weight screen: the row is the action, and it puts the weigh-in back.
      right: editable ? <UndoWord /> : undefined,
      onPress: editable ? () => setWeighInSkipped(day, false) : undefined,
    };
  }

  return [
    {
      id: TrackerId.Weight,
      key: 'weight',
      order: TrackerOrder.WEIGHT,
      // Reminders are about the real today, whatever day is showing.
      doneForReminders:
        weightEntries.some((e) => isLoggedOn(e.loggedAt, today)) ||
        isWeighInSkipped(today),
      todo: due
        ? {
            title: t('today.leftToDoList.logWeight'),
            sub: lastWeight
              ? t('today.leftToDoList.last', {
                  weight: formatWeight(lastWeight.lb),
                  loggedAt: formatLoggedAt(lastWeight.loggedAt),
                })
              : t('today.leftToDoList.noWeightLoggedYet'),
            icon: { name: 'scale-bathroom', color: 'water', bg: 'waterTint' },
            chevron: true,
            onPress: ({ navigation }) => navigation.navigate('LogWeight'),
          }
        : undefined,
      done,
    },
  ];
}
