import React from 'react';

import { useSleep } from '../../domain/sleep/SleepContext';
import { SleepSource } from '../../domain/sleep/models/sleepNight';
import { sleepRatingWord } from '../../domain/sleep/models/sleepScale';
import { bedToWake, sleepLength } from '../../domain/sleep/models/sleepWords';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { healthAppName } from '@shared/utils/healthApp';
import { t } from '@shared/i18n/i18n';
import { SleepRating } from '../components/SleepRating/SleepRating';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { TodayActions, TodayItem } from './todayItem';

/** The night that ended on the viewed day: done once there is one, to log while there isn't. */
export function useSleepItems(): TodayItem[] {
  const { day, isToday, editable } = useViewedDay();
  const sleep = useSleep();
  const waiting = isToday && sleep.waitingForHealth;
  const night = sleep.enabled ? sleep.onDay : undefined;
  const open = editable
    ? ({ navigation }: TodayActions) => navigation.navigate('Sleep', { day })
    : undefined;

  const times = night?.times;
  const where =
    night && night.source !== SleepSource.Manual ? healthAppName() : null;
  const detail = sleepDetail();
  function sleepDetail() {
    if (!times) return undefined;
    if (night?.rating)
      return `${sleepRatingWord(night.rating)} · ${bedToWake(times)}`;
    if (!where) return bedToWake(times);
    return t('today.doneList.fromHealth', {
      times: bedToWake(times),
      healthApp: where,
    });
  }
  function todoTitle() {
    if (waiting) return t('today.leftToDoList.lastNightsSleep');
    return isToday
      ? t('today.leftToDoList.logLastNight')
      : t('today.leftToDoList.logThatNight');
  }

  return [
    {
      id: TrackerId.Sleep,
      key: 'sleep',
      order: TrackerOrder.SLEEP,
      doneForReminders: !!night,
      todo:
        sleep.enabled && editable && !night
          ? {
              title: todoTitle(),
              sub: waiting
                ? t('today.leftToDoList.waitingFor', {
                    healthApp: healthAppName(),
                  })
                : t('today.leftToDoList.bedWakeRating'),
              icon: { name: 'weather-night', color: 'night', bg: 'nightTint' },
              chevron: true,
              onPress: open,
            }
          : undefined,
      done: night
        ? {
            title: times
              ? t('today.doneList.slept', {
                  length: sleepLength(times.asleepMinutes),
                })
              : t('today.doneList.lastNight', {
                  word: sleepRatingWord(night.rating ?? 3),
                }),
            sub: detail,
            brief: times
              ? t('today.doneList.sleptBrief', {
                  length: sleepLength(times.asleepMinutes),
                })
              : t('today.doneList.lastNightBrief'),
            chevron: editable,
            onPress: open,
            below:
              editable && times && night.rating === null ? (
                <SleepRating />
              ) : undefined,
          }
        : undefined,
    },
  ];
}
