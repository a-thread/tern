import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage';
import { WaterSettingsRows } from './components/WaterSettingsRows';
import { WaterReminderRows } from '../components/WaterReminderRows';
import { QuietHoursNote } from '../components/QuietHoursNote';
import { ReminderKey } from '../../domain/settings/models/reminderPlan';
import { t } from '@shared/i18n/i18n';

/** Settings › Water: tracking, the daily goal, and the reminder. */
export default function WaterSettingsScreen() {
  const { settings } = useSettings();
  return (
    <SettingsPage title={t('settings.waterSettings.water')}>
      <Group>
        <WaterSettingsRows />
      </Group>

      {settings.trackWater ? (
        <>
          <GroupLabel>{t('settings.waterSettings.reminder')}</GroupLabel>
          <Group>
            <WaterReminderRows />
          </Group>
          <QuietHoursNote keys={[ReminderKey.Water]} />
        </>
      ) : null}
    </SettingsPage>
  );
}
