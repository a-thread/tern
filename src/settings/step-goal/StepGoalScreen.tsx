import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  PushHeader,
  ToggleRow,
} from '@shared/components/ui';
import { useActivity } from '../../domain/activity/ActivityContext';
import { suggestGoal } from '../../domain/activity/models/stepGoal';
import { StepGoal } from '../../domain/settings/models/stepGoalHistory';
import { useSettings } from '../../domain/settings/SettingsContext';
import { StepGoalSlider } from '@shared/components/StepGoalSlider/StepGoalSlider';
import { Language, t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

const MIN = StepGoal.MIN;
const MAX = StepGoal.MAX;

export default function StepGoalScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { days } = useActivity();

  const recent = days.slice(-30).filter((d) => d.steps > 0);
  const goalDays = recent.filter((d) => d.steps >= d.goal).length;
  const movedDays = recent.filter((d) => d.movedToGoal).length;
  const average = recent.length
    ? Math.round(recent.reduce((sum, d) => sum + d.steps, 0) / recent.length)
    : null;
  const suggestion = settings.suggestStepAdjustments
    ? suggestGoal(days, settings.stepGoal)
    : null;

  const history = t('settings.stepGoal.history', {
    steps: Language.SLOT,
    days: recent.length,
    goalDays,
  }).split(Language.SLOT);

  const setGoal = (v: number) =>
    updateSettings({
      stepGoal: Math.round(Math.min(Math.max(v, MIN), MAX) / 100) * 100,
    });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.stepGoal.stepGoal')}
        backLabel={t('shared.action.back')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <StepGoalSlider />

        <GroupLabel>{t('settings.stepGoal.basedOnYourHistory')}</GroupLabel>
        <View style={s.card}>
          {average !== null && recent.length >= 3 ? (
            <Text style={s.historyText}>
              {history[0]}
              <Text style={s.bold}>
                {t('settings.stepGoal.steps', {
                  average: formatNumber(average),
                })}
              </Text>
              {history[1]}
              {movedDays > 0
                ? ` ${t('settings.stepGoal.movedDays', { count: movedDays })}`
                : null}
            </Text>
          ) : (
            <Text style={s.historyText}>
              {t('settings.stepGoal.onceTernHasA')}
            </Text>
          )}
        </View>

        <GroupLabel>{t('settings.stepGoal.adjusting')}</GroupLabel>
        <Group>
          <ToggleRow
            title={t('settings.stepGoal.suggestAdjustments')}
            sub={t('settings.stepGoal.ternCanSuggestA')}
            on={settings.suggestStepAdjustments}
            onToggle={(v) => updateSettings({ suggestStepAdjustments: v })}
          />
        </Group>

        {suggestion !== null ? (
          <View style={[s.card, { marginTop: space.md }]}>
            <Text style={s.historyText}>
              {suggestion < settings.stepGoal
                ? t('settings.stepGoal.mostDaysLandBelow', {
                    stepGoal: formatNumber(settings.stepGoal),
                    suggestion: formatNumber(suggestion),
                  })
                : t('settings.stepGoal.youveReachedYourGoal', {
                    suggestion: formatNumber(suggestion),
                  })}
            </Text>
            <Text style={s.suggestLink} onPress={() => setGoal(suggestion)}>
              {t('settings.stepGoal.use', {
                suggestion: formatNumber(suggestion),
              })}
            </Text>
          </View>
        ) : null}

        <Text style={s.footNote}>
          {t('settings.stepGoal.changingYourGoalNever')}
        </Text>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    suggestLink: {
      fontFamily: font.semibold,
      fontSize: 13,
      color: colors.ink,
      marginTop: space.sm,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    historyText: { ...typography.meta, lineHeight: 19 },
    bold: { fontFamily: font.semibold, color: colors.ink },
    footNote: {
      fontFamily: font.body,
      fontSize: 11,
      lineHeight: 17,
      color: colors.ink3,
      paddingHorizontal: space.sm,
      paddingTop: space.md,
    },
  }),
);
