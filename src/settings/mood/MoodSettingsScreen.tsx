import React from 'react';

import { Group, GroupLabel } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { MoodSettingsRows } from './components/MoodSettingsRows/MoodSettingsRows';
import { MoodReminderRows } from '../components/MoodReminderRows/MoodReminderRows';
import { t } from '@shared/i18n/i18n';

/** Settings › Mood and stress: the daily check-in, and its reminder. */
export default function MoodSettingsScreen() {
  const { settings } = useSettings();
  return (
    <SettingsPage title={t('settings.moodSettings.moodAndStress')}>
      <Group>
        <MoodSettingsRows />
      </Group>

      {settings.trackMood ? (
        <>
          <GroupLabel>{t('settings.moodSettings.reminder')}</GroupLabel>
          <Group>
            <MoodReminderRows />
          </Group>
        </>
      ) : null}
    </SettingsPage>
  );
}
