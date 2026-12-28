import React from 'react';

import { Group, Row, ToggleRow } from '@shared/components/ui';
import { space } from '@shared/theme';
import { healthAppName } from '@shared/utils/healthApp';
import { useSettingsNavigation } from '../../navigation/useAppNavigation';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useSleep } from '../../domain/sleep/SleepContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { SettingsPage } from '../components/SettingsPage/SettingsPage';
import { t } from '@shared/i18n/i18n';

/** Settings › Sleep: whether it's tracked, and a way to Health data, where reading it is switched. */
export default function SleepSettingsScreen() {
  const { settings, updateSettings } = useSettings();
  const sleep = useSleep();
  const navigation = useSettingsNavigation();
  const healthApp = healthAppName();
  const reading =
    settings.healthData.readSleep && sleep.access === HealthAccess.Connected;
  return (
    <SettingsPage title={t('settings.sleepSettings.sleep')}>
      <Group>
        <ToggleRow
          title={t('settings.sleepSettings.trackSleep')}
          sub={
            sleep.available
              ? t('settings.sleepSettings.fromHealthOrHand', { healthApp })
              : t('settings.sleepSettings.byHand')
          }
          on={settings.trackSleep}
          // Switched by hand, it's decided: finding nights never switches it back.
          onToggle={(v) =>
            updateSettings({ trackSleep: v, sleepDecided: true })
          }
        />
      </Group>
      {sleep.available ? (
        <Group style={{ marginTop: space.lg }}>
          <Row
            title={t('settings.sleepSettings.healthData')}
            sub={
              reading
                ? t('settings.sleepSettings.readingFrom', { healthApp })
                : t('settings.sleepSettings.notReadingFrom', { healthApp })
            }
            chevron
            onPress={() => navigation.navigate('HealthData')}
          />
        </Group>
      ) : null}
    </SettingsPage>
  );
}
