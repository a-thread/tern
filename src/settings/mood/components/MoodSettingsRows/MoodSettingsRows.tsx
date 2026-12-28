import React from 'react';

import { ToggleRow } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '@shared/i18n/i18n';

/** Whether the daily mood and stress check-in is switched on. */
export function MoodSettingsRows() {
  const { settings, updateSettings } = useSettings();
  return (
    <ToggleRow
      title={t('settings.moodSettingsRows.trackMoodAndStress')}
      sub={t('settings.moodSettingsRows.aQuickDailyCheck')}
      on={settings.trackMood}
      onToggle={(v) => updateSettings({ trackMood: v })}
    />
  );
}
