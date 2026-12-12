import React from 'react';

import { FootNote } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';
import { clockTime } from '@shared/utils/date';
import {
  planReminders,
  Reminders,
  type PlannedReminder,
} from '../../domain/settings/models/reminderPlan';
import { useSleep } from '../../domain/sleep/SleepContext';
import { useReminders } from '../hooks/useReminders';

/** Says when meal and water reminders stay quiet, while one of `keys` is on. */
export function QuietHoursNote({
  keys = Reminders.QUIET_WHILE_ASLEEP,
}: {
  keys?: readonly PlannedReminder['key'][];
}) {
  const { quietHours } = useSleep();
  const { settings, reminders } = useReminders();
  const { trackFood, trackWater } = settings;
  const on = planReminders(reminders, { trackFood, trackWater }).some((r) =>
    keys.includes(r.key),
  );
  if (!quietHours || !on) return null;
  return (
    <FootNote>
      {t('settings.remindersSettings.quietWhileAsleep', {
        from: clockTime(quietHours.from),
        to: clockTime(quietHours.to),
      })}
    </FootNote>
  );
}
