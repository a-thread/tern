import React from 'react';

import { Group, GroupLabel, ToggleRow } from '@shared/components/ui';
import { MacroSplitPicker } from '@shared/components/MacroSplitPicker/MacroSplitPicker';
import { useSettings } from '../../domain/settings/SettingsContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

/** Offers intake bars when the calorie screen was skipped. */
export default function MacroTargetsScreen() {
  const { settings, updateSettings } = useSettings();
  const askedWithCalories = settings.trackCalories && settings.showCalories;

  return (
    <WizardStep
      step={Step.MacroTargets}
      title={t('welcome.macroTargets.yourMacroTargets')}
      body={t('welcome.macroTargets.aStartingPointYou')}
    >
      <MacroSplitPicker />

      {askedWithCalories && !settings.showIntakeBars ? null : (
        <>
          <GroupLabel>{t('welcome.macroTargets.showIt')}</GroupLabel>
          <Group>
            {askedWithCalories ? null : (
              <ToggleRow
                title={t('welcome.macroTargets.showIntakeBars')}
                sub={t('welcome.macroTargets.proteinCarbsAndFat')}
                on={settings.showIntakeBars}
                onToggle={(v) => updateSettings({ showIntakeBars: v })}
              />
            )}
            {settings.showIntakeBars ? (
              <ToggleRow
                title={t('welcome.macroTargets.proteinAsAMinimum')}
                sub={t('welcome.macroTargets.somethingToReachNot')}
                on={settings.proteinAsMinimum}
                onToggle={(v) => updateSettings({ proteinAsMinimum: v })}
              />
            ) : null}
          </Group>
        </>
      )}
    </WizardStep>
  );
}
