import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  SegmentedControl,
  ToggleRow,
} from '@shared/components/ui';
import { CalorieTargetPicker } from '@shared/components/CalorieTargetPicker/CalorieTargetPicker';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import { Aim, AIM_LABEL } from '@/domain/settings/models/aim';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

const AIMS = Object.values(Aim);

/** No estimate from age or height: the adaptive target learns the real number. */
export default function CalorieTargetScreen() {
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const adaptive = useAdaptiveTarget();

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
        {adaptive.available ? (
          <ToggleRow
            title={t('welcome.calorieTarget.adaptMyTarget')}
            sub={t('welcome.calorieTarget.learnsHowMuchEnergy')}
            on={settings.adaptTarget}
            onToggle={(v) => updateSettings({ adaptTarget: v })}
          />
        ) : null}
      </Group>

      {adaptive.on ? (
        <>
          <Text style={s.label}>{t('welcome.calorieTarget.aimingTo')}</Text>
          <SegmentedControl
            options={AIMS}
            value={settings.aim}
            onChange={(aim) => updateSettings({ aim })}
            label={(a) => AIM_LABEL[a]}
          />
        </>
      ) : null}
    </WizardStep>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    label: { ...typography.label, marginTop: space.md, marginBottom: 6 },
  }),
);
