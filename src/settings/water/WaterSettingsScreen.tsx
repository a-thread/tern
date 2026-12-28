import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { WaterSettingsRows } from './components/WaterSettingsRows/WaterSettingsRows';
import { WaterReminderRows } from '../components/WaterReminderRows/WaterReminderRows';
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
        </>
      ) : null}
    </SettingsPage>
  );
}
