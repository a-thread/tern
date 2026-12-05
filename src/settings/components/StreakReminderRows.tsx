import React from 'react';

import { ToggleRow } from '@shared/components/ui';
import { healthAppName } from '@shared/utils/healthApp';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useReminders } from '../hooks/useReminders';
import { t } from '@shared/i18n/i18n';

/** Says so when reading steps is off, since they follow steps. */
export function StreakReminderRows() {
  const { reminders, text, patch } = useReminders();
  const { settings } = useSettings();
  return (
    <ToggleRow
      title={t('settings.streakReminderRows.streakReminders')}
      sub={
        settings.healthData.readSteps
          ? text.streak
          : t('settings.streakReminderRows.needsStepsFromWhich', {
              healthAppName: healthAppName(),
            })
      }
      on={reminders.streak.on}
      onToggle={(on) => patch('streak', { on })}
    />
  );
}
