import React from 'react';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { ZoneEnd, resolveZone } from '@/domain/food/models/intakeZone';
import { ZoneStepper } from '@shared/components/ZoneStepper/ZoneStepper';
import { CalorieTargetPicker } from '@shared/components/CalorieTargetPicker/CalorieTargetPicker';
import { AdaptiveTargetCard } from './components/AdaptiveTargetCard/AdaptiveTargetCard';
import { t } from '@shared/i18n/i18n';

/** The Calories tab of Targets: the daily target, the intake-bar zone, and the adaptive suggestion. */
export function CaloriesTab() {
  const { settings } = useSettings();
  const zone = resolveZone(settings.calorieZone, settings.calorieTarget);

  return (
    <>
      <CalorieTargetPicker />
      {settings.trackMacros ? (
        <FootNote>
          {t('settings.caloriesTab.yourMacroPercentagesStay')}
        </FootNote>
      ) : null}

      {settings.showIntakeBars ? (
        <>
          <GroupLabel>{t('settings.caloriesTab.targetZone')}</GroupLabel>
          <Group>
            <Row
              title={t('settings.caloriesTab.low')}
              right={<ZoneStepper end={ZoneEnd.Min} zone={zone} />}
            />
            <Row
              title={t('settings.caloriesTab.high')}
              right={<ZoneStepper end={ZoneEnd.Max} zone={zone} />}
            />
          </Group>
          <FootNote>{t('settings.caloriesTab.theRangeShownOn')}</FootNote>
        </>
      ) : null}

      <AdaptiveTargetCard />
    </>
  );
}
