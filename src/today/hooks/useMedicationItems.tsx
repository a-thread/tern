import React from 'react';

import { useMedication } from '../../domain/medication/MedicationContext';
import { formatMinutes } from '../../domain/settings/models/reminderTimes';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { BurstLooks } from '@shared/components/PickBurst/models/burstLook';
import { t } from '@shared/i18n/i18n';
import { RowButton } from '../components/RowButton/RowButton';
import { UndoWord } from '../components/UndoWord/UndoWord';
import { TrackerId, TrackerOrder } from '../models/tracker';
import type { RowIcon, TodayItem } from './todayItem';

const PILL: RowIcon = { name: 'pill', color: 'violet', bg: 'violetTint' };

/** One item per medication: due on the viewed day, or taken. */
export function useMedicationItems(): TodayItem[] {
  const { editable } = useViewedDay();
  const { due, taken, takenToday, setTaken } = useMedication();

  const item = (id: string): TodayItem => ({
    id: TrackerId.Medication,
    key: `medication-${id}`,
    subject: id,
    order: TrackerOrder.MEDICATION,
    // Reminders are about the real today, whatever day is showing.
    doneForReminders: takenToday.has(id),
  });
  const items: TodayItem[] = [
    ...due.map((m) => ({
      ...item(m.id),
      todo: editable
        ? {
            title: t('today.leftToDoList.take', { name: m.name }),
            sub: t('today.leftToDoList.due', { minutes: formatMinutes(m.at) }),
            icon: PILL,
            // Like water, only the button records a dose, so a stray tap on the row can't.
            right: (
              <RowButton
                label={t('today.leftToDoList.markTaken')}
                confirmLabel={t('today.leftToDoList.taken')}
                accessibilityLabel={t('today.leftToDoList.markDueTaken', {
                  name: m.name,
                  minutes: formatMinutes(m.at),
                })}
                onPress={() => setTaken(m.id, true)}
              />
            ),
          }
        : undefined,
    })),
    ...taken.map((m) => ({
      ...item(m.id),
      done: {
        title: t('today.doneList.took', { name: m.name }),
        brief: t('today.doneList.tookBrief', { name: m.name }),
        burst: BurstLooks.DIAL,
        // Mirrors "Mark taken" in Left to do: the row is the action (today and yesterday).
        right: editable ? <UndoWord /> : undefined,
        onPress: editable ? () => setTaken(m.id, false) : undefined,
      },
    })),
  ];
  // Taken today but not listed on the viewed day: still quiets its reminder.
  const listed = new Set(items.map((i) => i.subject));
  for (const id of takenToday) if (!listed.has(id)) items.push(item(id));
  return items;
}
