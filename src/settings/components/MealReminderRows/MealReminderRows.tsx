import React from 'react';

import { useReminders } from '../../hooks/useReminders';
import { ReminderBlock, ReminderTimeRow } from '../ReminderBlock/ReminderBlock';
import { t } from '@shared/i18n/i18n';

/** The meal reminders: on or off, and the midday and evening times. */
export function MealReminderRows() {
  const { reminders, text, patch } = useReminders();
  const meals = reminders.mealLog;
  return (
    <ReminderBlock
      title={t('settings.mealReminderRows.mealReminders')}
      sub={text.meals}
      on={meals.on}
      onToggle={(on) => patch('mealLog', { on })}
    >
      <ReminderTimeRow
        label={t('settings.mealReminderRows.midday')}
        minutes={meals.midday}
        onChange={(midday) => patch('mealLog', { midday })}
      />
      <ReminderTimeRow
        label={t('settings.mealReminderRows.evening')}
        minutes={meals.evening}
        onChange={(evening) => patch('mealLog', { evening })}
      />
    </ReminderBlock>
  );
}
