import React from 'react';

import {
  Group,
  GroupLabel,
  ToggleRow,
} from '@shared/components/ui';
import { CalorieTargetPicker } from '@shared/components/CalorieTargetPicker/CalorieTargetPicker';
import { useSettings } from '@/domain/settings/SettingsContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

/** No estimate from age or height: a starting number the person picks. */
export default function CalorieTargetScreen() {
  const { settings, updateSettings } = useSettings();

  return (
    <WizardStep
      step={Step.CalorieTarget}
      title={t('welcome.calorieTarget.yourDailyCalorieTarget')}
      body={t('welcome.calorieTarget.aStartingPointYou')}
    >
      <CalorieTargetPicker />

      <GroupLabel>{t('welcome.calorieTarget.showIt')}</GroupLabel>
      <Group>
        <ToggleRow
          title={t('welcome.calorieTarget.showIntakeBars')}
          sub={t('welcome.calorieTarget.caloriesAgainstASoft')}
          on={settings.showIntakeBars}
          onToggle={(v) => updateSettings({ showIntakeBars: v })}
        />
      </Group>

    </WizardStep>
  );
}
