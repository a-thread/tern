import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  IconBadge,
  PushHeader,
  ToggleRow,
  Stepper,
  Icon,
} from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import { StreakFreezes } from '../../domain/activity/models/dayRecord';
import { t } from '@shared/i18n/i18n';

export default function RestDaysScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { freezes } = useActivity();

  const stepAllowance = (delta: number) =>
    updateSettings({
      restDaysPerWeek: Math.min(
        Math.max(settings.restDaysPerWeek + delta, 0),
        7,
      ),
    });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.restDays.restDays')}
        backLabel={t('shared.action.back')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.card}>
          <Text style={s.intro}>
            {t('settings.restDays.arcticTernsStopFor')}
          </Text>
        </View>

        <GroupLabel>{t('settings.restDays.allowance')}</GroupLabel>
        <Group>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>
                {t('settings.restDays.restDaysPerWeek')}
              </Text>
              <Text style={s.rowSub}>
                {t('settings.restDays.unusedOnesDontCarry')}
              </Text>
            </View>
            <Stepper
              value={settings.restDaysPerWeek}
              onDecrement={() => stepAllowance(-1)}
              onIncrement={() => stepAllowance(1)}
              decrementLabel={t('settings.restDays.fewerRestDays')}
              incrementLabel={t('settings.restDays.moreRestDays')}
              valueMinWidth={26}
            />
          </View>
          <ToggleRow
            title={t('settings.restDays.autoDetect')}
            sub={t('settings.restDays.countAPastDay')}
            on={settings.autoDetectRestDays}
            onToggle={(v) => updateSettings({ autoDetectRestDays: v })}
          />
        </Group>

        <GroupLabel>{t('settings.restDays.whatARestDay')}</GroupLabel>
        <Group>
          <InfoRow
            text={t('settings.restDays.keepsYourStreak')}
            sub={t('settings.restDays.theCountHoldsIt')}
          />
          <InfoRow
            text={t('settings.restDays.earns10Waypoints')}
            sub={
              settings.trackMovement
                ? t('settings.restDays.restingCountsAsShowing')
                : t('settings.restDays.restingCountsAsShowing2')
            }
          />
          <View style={s.row}>
            <IconBadge bg={colors.driftwoodTint}>
              <Icon name='minus' size={16} color={colors.driftwood} />
            </IconBadge>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>
                {t('settings.restDays.showsInDriftwood')}
              </Text>
              <Text style={s.rowSub}>
                {t('settings.restDays.distinctFromADay')}
              </Text>
            </View>
          </View>
        </Group>

        <GroupLabel>{t('settings.restDays.streakFreezes')}</GroupLabel>
        <Group>
          <InfoRow
            text={
              freezes === 0
                ? t('settings.restDays.noFreezesRightNow')
                : t('settings.restDays.freezesReady', { count: freezes })
            }
            sub={t('settings.restDays.heldForTheNext')}
          />
          <InfoRow
            text={t('settings.restDays.earnOneEveryDays', {
              every: StreakFreezes.EVERY,
            })}
            sub={t('settings.restDays.forEveryDaysIn', {
              every: StreakFreezes.EVERY,
              max: StreakFreezes.MAX,
            })}
          />
          <InfoRow
            text={t('settings.restDays.usedForYou')}
            sub={t('settings.restDays.missADayAnd')}
          />
        </Group>

        <GroupLabel>{t('settings.restDays.whenRestDaysRun')}</GroupLabel>
        <View style={s.card}>
          <Text style={s.intro}>{t('settings.restDays.runningOutOfRest')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({ text, sub }: { text: string; sub: string }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.row}>
      <IconBadge bg={colors.doneTint}>
        <Icon name='check' size={16} color={colors.done} />
      </IconBadge>
      <View style={{ flex: 1 }}>
        <Text style={s.rowTitle}>{text}</Text>
        <Text style={s.rowSub}>{sub}</Text>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: 6,
    },
    intro: { ...typography.meta, lineHeight: 19 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      paddingVertical: space.md,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
  }),
);
