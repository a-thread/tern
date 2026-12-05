import React from 'react';

import { useReminders } from '../hooks/useReminders';
import { ReminderBlock, ReminderTimeRow } from './ReminderBlock/ReminderBlock';
import { ReminderKey } from '../../domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';

/** The daily check-in reminder. Only offered while mood tracking is on. */
export function MoodReminderRows() {
  const { settings, reminders, text, patch } = useReminders();
  const mood = reminders.mood;
  if (!settings.trackMood) return null;
  return (
    <ReminderBlock
      title={t('settings.moodReminderRows.checkInReminder')}
      sub={text.mood}
      on={mood.on}
      onToggle={(on) => patch(ReminderKey.Mood, { on })}
    >
      <ReminderTimeRow
        label={t('settings.moodReminderRows.time')}
        minutes={mood.at}
        onChange={(at) => patch(ReminderKey.Mood, { at })}
      />
    </ReminderBlock>
  );
}
