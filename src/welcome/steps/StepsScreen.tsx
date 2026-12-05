import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, Icon, IconBadge, Row } from '@shared/components/ui';
import { StepGoalSlider } from '@shared/components/StepGoalSlider/StepGoalSlider';
import { healthAppName } from '@shared/utils/healthApp';
import { useConnectHealth } from '@shared/hooks/useConnectHealth';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { StepsStatus } from '@/domain/activity/models/stepsStatus';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

/** Connecting the phone's health app, and a daily step goal (the same slider as Settings). */
export default function StepsScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings } = useSettings();
  const { status } = useActivity();
  const { busy, requestAccess } = useConnectHealth();
  const healthApp = healthAppName();
  const connected = status === StepsStatus.Connected;

  return (
    <WizardStep
      step={Step.Steps}
      title={t('welcome.steps.stepsComeFromYour')}
      body={
        settings.trackMovement
          ? t('welcome.steps.ternReadsYourSteps', { healthApp })
          : t('welcome.steps.ternReadsYourSteps2', { healthApp })
      }
    >
      <Group style={s.group}>
        <Row
          title={healthApp}
          sub={
            connected
              ? t('welcome.steps.connected')
              : t('welcome.steps.countStepsWithoutTyping')
          }
          icon={
            <IconBadge bg={colors.glacierTint}>
              <Icon name='heart-pulse' size={16} color={colors.glacierDeep} />
            </IconBadge>
          }
          right={
            connected ? null : (
              <Pressable
                onPress={requestAccess}
                disabled={busy}
                hitSlop={8}
                accessibilityRole='button'
                accessibilityLabel={t('welcome.steps.connect', { healthApp })}
              >
                <Text style={s.connect}>{t('welcome.steps.connect2')}</Text>
              </Pressable>
            )
          }
        />
      </Group>

      <GroupLabel>{t('welcome.steps.dailyStepGoal')}</GroupLabel>
      <StepGoalSlider />
    </WizardStep>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    connect: { fontFamily: font.semibold, fontSize: 13.5, color: colors.coral },
    group: { marginTop: space.md },
  }),
);
