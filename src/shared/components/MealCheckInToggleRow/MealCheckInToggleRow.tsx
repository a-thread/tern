import React from 'react';

import { ToggleRow } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '../../i18n/i18n';

/** Turns the check-in after meals on or off. Off by default, so it stays out of the way. */
export function MealCheckInToggleRow() {
  const { settings, updateSettings } = useSettings();
  return (
    <ToggleRow
      title={t('shared.mealCheckInToggleRow.askHowMealsWent')}
      sub={t('shared.mealCheckInToggleRow.aQuickNoteOn')}
      on={settings.checkInAfterMeals}
      onToggle={(v) => updateSettings({ checkInAfterMeals: v })}
    />
  );
}
