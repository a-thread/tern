import React from 'react';

import { ReminderKey } from '../../domain/settings/models/reminderPlan';
import { useReminders } from '../hooks/useReminders';
import { ReminderBlock, ReminderTimeRow } from './ReminderBlock/ReminderBlock';
import { t } from '@shared/i18n/i18n';

/** For someone who doesn't track food. */
export function EatReminderRows() {
  const { reminders, text, patch } = useReminders();
  const eat = reminders.eat;
  return (
    <ReminderBlock
      title={t('settings.eatReminderRows.remindersToEat')}
      sub={eat.on ? text.eat : t('settings.eatReminderRows.aGentleNudgeTo')}
      on={eat.on}
      onToggle={(on) => patch(ReminderKey.Eat, { on })}
    >
      <ReminderTimeRow
        label={t('settings.eatReminderRows.midday')}
        minutes={eat.midday}
        onChange={(midday) => patch(ReminderKey.Eat, { midday })}
      />
      <ReminderTimeRow
        label={t('settings.eatReminderRows.evening')}
        minutes={eat.evening}
        onChange={(evening) => patch(ReminderKey.Eat, { evening })}
      />
    </ReminderBlock>
  );
}
