import React from 'react';

import { Group, ToggleRow } from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { describeReminders } from '../../domain/settings/models/reminderDescriptions';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { useWizard } from '../hooks/useWizard';
import { WizardStep as Step } from '../models/wizardSteps';
import { space } from '@shared/theme';
import { StyleSheet } from 'react-native';
import { t } from '@shared/i18n/i18n';

/** Asks for notifications here, once it's clear why. */
export default function RemindersStepScreen() {
  const { settings, updateSettings } = useSettings();
  const wizard = useWizard(Step.Reminders);
  const { reminders } = settings;
  // The real schedule, as Settings › Reminders words it.
  const when = describeReminders(reminders, settings.weighInFrequency);

  return (
    <WizardStep
      step={Step.Reminders}
      title={t('welcome.remindersStep.aNudgeNowAnd')}
      body={t('welcome.remindersStep.remindersGoQuietOnce')}
      skip={null}
      primary={{
        label: t('welcome.remindersStep.turnOnReminders'),
        onPress: () => wizard.finish(true),
      }}
      secondary={{
        label: t('shared.action.notNow'),
        onPress: () => wizard.finish(),
      }}
    >
      <Group style={s.body}>
        {settings.trackFood ? (
          <ToggleRow
            title={t('welcome.remindersStep.mealReminders')}
            sub={t('welcome.remindersStep.ifAMealIs', { meals: when.meals })}
            on={reminders.mealLog.on}
            onToggle={(on) =>
              updateSettings({
                reminders: {
                  ...reminders,
                  mealLog: { ...reminders.mealLog, on },
                },
              })
            }
          />
        ) : (
          <ToggleRow
            title={t('welcome.remindersStep.remindersToEat')}
            sub={t('welcome.remindersStep.withNothingToLog', { eat: when.eat })}
            on={reminders.eat.on}
            onToggle={(on) =>
              updateSettings({
                reminders: { ...reminders, eat: { ...reminders.eat, on } },
              })
            }
          />
        )}
        {settings.trackWeight ? (
          <ToggleRow
            title={t('welcome.remindersStep.weighInReminder')}
            sub={when.weighIn}
            on={reminders.weighIn.on}
            onToggle={(on) =>
              updateSettings({
                reminders: {
                  ...reminders,
                  weighIn: { ...reminders.weighIn, on },
                },
              })
            }
          />
        ) : null}
      </Group>
    </WizardStep>
  );
}

const s = StyleSheet.create({
  body: {
    marginTop: space.md,
  },
});
