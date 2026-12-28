import React from 'react';

import { useReminders } from '../../hooks/useReminders';
import TimeStepperRow from '../TimeStepperRow/TimeStepperRow';
import { ReminderBlock, ReminderTimeRow } from '../ReminderBlock/ReminderBlock';
import { stepWeekday } from '@/domain/settings/models/reminderTimes';
import { weekdayPlural } from '@/domain/settings/models/reminderDescriptions';
import { ReminderKey } from '@/domain/settings/models/reminder';
import { Frequency } from '@shared/models/frequency';
import { t } from '@shared/i18n/i18n';

/** The weigh-in reminder, on the day and time it fires. Only offered while weight is tracked. */
export function WeightReminderRows() {
  const { settings, reminders, text, patch } = useReminders();
  const weighIn = reminders.weighIn;
  if (!settings.trackWeight) return null;
  return (
    <ReminderBlock
      title={t('settings.weightReminderRows.weighInReminder')}
      sub={text.weighIn}
      on={weighIn.on}
      onToggle={(on) => patch(ReminderKey.WeighIn, { on })}
    >
      {settings.weighInFrequency === Frequency.Weekly ? (
        <TimeStepperRow
          key='day'
          label={t('settings.weightReminderRows.day')}
          value={weekdayPlural(weighIn.weekday)}
          onStep={(d) =>
            patch(ReminderKey.WeighIn, {
              weekday: stepWeekday(weighIn.weekday, d),
            })
          }
        />
      ) : null}
      <ReminderTimeRow
        key='time'
        label={t('settings.weightReminderRows.time')}
        minutes={weighIn.at}
        onChange={(at) => patch(ReminderKey.WeighIn, { at })}
      />
    </ReminderBlock>
  );
}
