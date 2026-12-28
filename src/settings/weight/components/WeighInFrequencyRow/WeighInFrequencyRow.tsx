import React from 'react';

import { PillToggle } from '@/settings/components/PillToggle/PillToggle';
import { Row } from '@shared/components/ui';
import { Frequency } from '@shared/models/frequency';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '@shared/i18n/i18n';

const FREQUENCIES = [Frequency.Daily, Frequency.Weekly];

/** How often Today asks for a weigh-in (the weigh-in reminder follows it). */
export function WeighInFrequencyRow() {
  const { settings, updateSettings } = useSettings();
  return (
    <Row
      title={t('settings.weighInFrequencyRow.howOften')}
      sub={
        settings.weighInFrequency === Frequency.Daily
          ? t('settings.weighInFrequencyRow.todayAsksForA')
          : t('settings.weighInFrequencyRow.todayAsksOnceA')
      }
      right={
        <PillToggle
          options={FREQUENCIES}
          value={settings.weighInFrequency}
          onChange={(f) => updateSettings({ weighInFrequency: f })}
          label={(f) =>
            f === Frequency.Daily
              ? t('settings.weighInFrequencyRow.daily')
              : t('settings.weighInFrequencyRow.weekly')
          }
        />
      }
    />
  );
}
