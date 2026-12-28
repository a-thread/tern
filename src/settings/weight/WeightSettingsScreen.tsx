import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { WeightSettingsRows } from './components/WeightSettingsRows/WeightSettingsRows';
import { WeighInFrequencyRow } from './components/WeighInFrequencyRow/WeighInFrequencyRow';
import { WeightReminderRows } from '../components/WeightReminderRows/WeightReminderRows';
import { t } from '@shared/i18n/i18n';

/** Settings › Weight: tracking, the goal, how often to weigh in, and the reminder. */
export default function WeightSettingsScreen() {
  const { settings } = useSettings();
  return (
    <SettingsPage title={t('settings.weightSettings.weight')}>
      <Group>
        <WeightSettingsRows />
        {settings.trackWeight ? <WeighInFrequencyRow /> : null}
      </Group>

      {settings.trackWeight ? (
        <>
          <GroupLabel>{t('settings.weightSettings.reminder')}</GroupLabel>
          <Group>
            <WeightReminderRows />
          </Group>
        </>
      ) : null}
    </SettingsPage>
  );
}
