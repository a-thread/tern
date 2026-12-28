import React from 'react';

import { Divider, ToggleRow } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import TimeStepperRow from '@/settings/components/TimeStepperRow/TimeStepperRow';
import { clampWaterGoal } from '@/domain/settings/models/waterGoal';
import { t } from '@shared/i18n/i18n';

/** Whether water is tracked, and the daily goal. */
export function WaterSettingsRows() {
  const { settings, updateSettings } = useSettings();
  const { formatVolume, stepWaterGoal } = useUnits();
  return (
    <>
      <ToggleRow
        title={t('settings.waterSettingsRows.trackWater')}
        sub={
          settings.trackFood
            ? t('settings.waterSettingsRows.logDrinksFromToday')
            : t('settings.waterSettingsRows.logDrinksFromToday2')
        }
        on={settings.trackWater}
        onToggle={(v) => updateSettings({ trackWater: v })}
      />
      {settings.trackWater ? (
        <>
          <Divider />
          <TimeStepperRow
            label={t('settings.waterSettingsRows.dailyGoal')}
            value={formatVolume(settings.waterGoalOz)}
            onStep={(d) =>
              updateSettings({
                waterGoalOz: clampWaterGoal(
                  stepWaterGoal(settings.waterGoalOz, d),
                ),
              })
            }
          />
        </>
      ) : null}
    </>
  );
}
