import React from 'react';
import { StyleSheet } from 'react-native';

import { FootNote, Group, ToggleRow } from '@shared/components/ui';
import { MealCheckInToggleRow } from '@shared/components/MealCheckInToggleRow/MealCheckInToggleRow';
import { useSettings } from '../../domain/settings/SettingsContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';

/** Turning calories on here also shows the counts, since that's what was asked for. */
export default function FoodStyleScreen() {
  const { settings, updateSettings } = useSettings();
  const calories = settings.trackCalories && settings.showCalories;

  return (
    <WizardStep
      step={Step.FoodStyle}
      title={t('welcome.foodStyle.foodLoggingOptions')}
      body={t('welcome.foodStyle.pickWhatToTrack')}
    >
      <Group style={s.group}>
        <ToggleRow
          title={t('welcome.foodStyle.trackCalories')}
          sub={t('welcome.foodStyle.aDailyCalorieTarget')}
          on={calories}
          onToggle={(v) =>
            updateSettings(
              v
                ? { trackCalories: true, showCalories: true }
                : { trackCalories: false },
            )
          }
        />
        <ToggleRow
          title={t('welcome.foodStyle.trackMacros')}
          sub={t('welcome.foodStyle.proteinCarbAndFat')}
          on={settings.trackMacros}
          onToggle={(v) => updateSettings({ trackMacros: v })}
        />
        <MealCheckInToggleRow />
      </Group>
      {calories || settings.trackMacros ? null : (
        <FootNote>{t('welcome.foodStyle.justWhatYouAte')}</FootNote>
      )}
    </WizardStep>
  );
}

const s = StyleSheet.create({
  group: { marginTop: space.md },
});
