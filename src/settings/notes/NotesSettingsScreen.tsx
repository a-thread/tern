import React from 'react';

import { FootNote, Group, ToggleRow } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { t } from '@shared/i18n/i18n';

/** Settings › Notes: whether Today offers a note for the day. Turning it off keeps what was written. */
export default function NotesSettingsScreen() {
  const { settings, updateSettings } = useSettings();
  return (
    <SettingsPage title={t('settings.notesSettings.notes')}>
      <Group>
        <ToggleRow
          title={t('settings.notesSettings.notes')}
          sub={t('settings.notesSettings.aFewWordsAbout')}
          on={settings.trackNotes}
          onToggle={(v) => updateSettings({ trackNotes: v })}
        />
      </Group>
      <FootNote>{t('settings.notesSettings.turningNotesOffHides')}</FootNote>
    </SettingsPage>
  );
}
