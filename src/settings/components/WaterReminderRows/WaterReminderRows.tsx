import React from 'react';

import { useReminders } from '../../hooks/useReminders';
import TimeStepperRow from '../TimeStepperRow/TimeStepperRow';
import { ReminderBlock } from '../ReminderBlock/ReminderBlock';
import { Reminders, ReminderKey } from '@/domain/settings/models/reminder';
import { t } from '@shared/i18n/i18n';
import { clockTime } from '@shared/utils/date';

const LAST_HOUR = 23 * 60;
const clampMinutes = (minutes: number) =>
  Math.min(Math.max(minutes, 0), LAST_HOUR);

/** The water reminder: the window it runs in and how often. Only offered while water is tracked. */
export function WaterReminderRows() {
  const { settings, reminders, text, patch } = useReminders();
  const water = reminders.water;
  if (!settings.trackWater) return null;
  return (
    <ReminderBlock
      title={t('settings.waterReminderRows.waterReminder')}
      sub={text.water}
      on={water.on}
      onToggle={(on) => patch(ReminderKey.Water, { on })}
    >
      <TimeStepperRow
        label={t('settings.waterReminderRows.from')}
        value={clockTime(water.start)}
        onStep={(d) => {
          const start = clampMinutes(water.start + d * 60);
          patch(ReminderKey.Water, { start, end: Math.max(water.end, start) });
        }}
      />
      <TimeStepperRow
        label={t('settings.waterReminderRows.until')}
        value={clockTime(water.end)}
        onStep={(d) => {
          const end = clampMinutes(water.end + d * 60);
          patch(ReminderKey.Water, { end, start: Math.min(water.start, end) });
        }}
      />
      <TimeStepperRow
        label={t('settings.waterReminderRows.every')}
        value={t('settings.waterReminderRows.hours', {
          count: water.everyHours,
          everyHours: water.everyHours,
        })}
        onStep={(d) =>
          patch(ReminderKey.Water, {
            everyHours: Math.min(
              Math.max(water.everyHours + d, Reminders.WATER_EVERY_HOURS.min),
              Reminders.WATER_EVERY_HOURS.max,
            ),
          })
        }
      />
    </ReminderBlock>
  );
}
