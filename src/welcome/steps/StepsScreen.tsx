import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, Icon, IconBadge, Row } from '@shared/components/ui';
import { StepGoalSlider } from '@shared/components/StepGoalSlider/StepGoalSlider';
import { healthAppName } from '@shared/utils/healthApp';
import { useConnectHealth } from './hooks/useConnectHealth';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import { HealthAccess } from '../../domain/health/models/healthAccess';
import { HealthAppState } from '../../domain/health/models/healthAppState';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

/** Connecting the phone's health app, and a daily step goal (the same slider as Settings). */
export default function StepsScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings } = useSettings();
  const { status, healthApp: app, openHealthStore } = useActivity();
  const { busy, requestAccess } = useConnectHealth();
  const healthApp = healthAppName();
  const connected = status === HealthAccess.Connected;
  // Health Connect can be missing or too old on Android; the store fixes either.
  function storeCopy() {
    if (app === HealthAppState.NotInstalled)
      return {
        sub: t('welcome.steps.installFirst'),
        label: t('welcome.steps.install2'),
        a11y: t('welcome.steps.install', { healthApp }),
      };
    if (app === HealthAppState.NeedsUpdate)
      return {
        sub: t('welcome.steps.updateFirst'),
        label: t('welcome.steps.update2'),
        a11y: t('welcome.steps.update', { healthApp }),
      };
    return null;
  }
  const store = storeCopy();

  function rightAction() {
    if (connected) return null;
    if (store)
      return (
        <Pressable
          onPress={openHealthStore}
          hitSlop={8}
          accessibilityRole='button'
          accessibilityLabel={store.a11y}
        >
          <Text style={s.connect}>{store.label}</Text>
        </Pressable>
      );
    return (
      <Pressable
        onPress={requestAccess}
        disabled={busy}
        hitSlop={8}
        accessibilityRole='button'
        accessibilityLabel={t('welcome.steps.connect', { healthApp })}
      >
        <Text style={s.connect}>{t('welcome.steps.connect2')}</Text>
      </Pressable>
    );
  }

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
              : (store?.sub ?? t('welcome.steps.countStepsWithoutTyping'))
          }
          icon={
            <IconBadge bg={colors.glacierTint}>
              <Icon name='heart-pulse' size={16} color={colors.glacierDeep} />
            </IconBadge>
          }
          right={rightAction()}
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
