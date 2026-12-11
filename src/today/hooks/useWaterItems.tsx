import React from 'react';

import { useUnits } from '../../domain/settings/hooks/useUnits';
import { useWater } from '../../domain/water/WaterContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { t } from '@shared/i18n/i18n';
import { WaterAddButton } from '../components/WaterAddButton/WaterAddButton';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayItem } from './todayItem';

/** Water under the goal, with a quick add; the day's water once the goal is met. */
export function useWaterItems(): TodayItem[] {
  const { isToday, editable } = useViewedDay();
  const water = useWater();
  const { formatVolume } = useUnits();
  if (!water.enabled)
    return [
      {
        id: TrackerId.Water,
        key: 'water',
        order: TrackerOrder.WATER,
        doneForReminders: false,
      },
    ];

  const { totalOz, goalOz } = water;
  const amount = t('today.doneList.of', {
    volume: formatVolume(totalOz),
    volume2: formatVolume(goalOz),
  });
  // Today's water shows once the goal is met; a past day shows whatever was drunk.
  const showDone = totalOz > 0 && (water.reached || !isToday);
  return [
    {
      id: TrackerId.Water,
      key: 'water',
      order: TrackerOrder.WATER,
      doneForReminders: water.reached,
      todo:
        editable && totalOz < goalOz
          ? {
              title: t('today.waterTodoRow.water'),
              sub: t('today.waterTodoRow.of', {
                volume: formatVolume(totalOz),
                volume2: formatVolume(goalOz),
              }),
              icon: { name: 'water-outline', color: 'water', bg: 'waterTint' },
              onPress: ({ openWaterSheet }) => openWaterSheet(),
              right: <WaterAddButton />,
            }
          : undefined,
      done: showDone
        ? {
            title: t('today.doneList.water'),
            sub: amount,
            brief: t('today.doneList.waterBrief', {
              volume: formatVolume(totalOz),
            }),
            // A past day lists whatever was drunk; the tick is only for a goal that was met.
            icon: water.reached
              ? undefined
              : { name: 'water-outline', color: 'water', bg: 'waterTint' },
            chevron: editable,
            onPress: editable
              ? ({ openWaterSheet }) => openWaterSheet()
              : undefined,
          }
        : undefined,
    },
  ];
}
