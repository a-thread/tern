import React from 'react';

import { FootNote, Group, ToggleRow } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { SettingsPage } from '../components/SettingsPage';
import { t } from '@shared/i18n/i18n';

/** Settings › Digestion: whether the Food page offers a digestion log. Turning it off keeps what was logged. */
export default function DigestionSettingsScreen() {
  const { settings, updateSettings } = useSettings();
  return (
    <SettingsPage title={t('settings.digestionSettings.digestion')}>
      <Group>
        <ToggleRow
          title={t('settings.digestionSettings.trackDigestion')}
          sub={t('settings.digestionSettings.rateEachOne')}
          on={settings.trackDigestion}
          // Fiber comes on with it, since the two are read together; it can be turned off again.
          onToggle={(v) =>
            updateSettings(
              v
                ? { trackDigestion: true, trackFiber: true }
                : { trackDigestion: false },
            )
          }
        />
        <ToggleRow
          title={t('settings.digestionSettings.trackFiber')}
          sub={t('settings.digestionSettings.fiberWithNoTarget')}
          on={settings.trackFiber}
          onToggle={(v) => updateSettings({ trackFiber: v })}
        />
      </Group>
      <FootNote>{t('settings.digestionSettings.onlyForYou')}</FootNote>
    </SettingsPage>
  );
}
