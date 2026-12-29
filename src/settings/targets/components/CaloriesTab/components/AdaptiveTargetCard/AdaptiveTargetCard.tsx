import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  BottomSheet,
  FootNote,
  Group,
  GroupLabel,
  ProgressBar,
  Row,
  SegmentedControl,
  ToggleRow,
} from '@shared/components/ui';
import { PaceReason } from '@shared/components/PaceReason/PaceReason';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import {
  EnergyStatus,
  AdaptiveTarget,
} from '@/domain/food/models/energyBalance';
import { TargetAccess, TargetNote } from '@/domain/food/models/targetPrompt';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { Aim, AIM_LABEL } from '@/domain/settings/models/aim';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

class AimChoices {
  static readonly AIMS = Object.values(Aim);
  static readonly NOTE_KEY = {
    [TargetNote.Fits]: 'settings.adaptiveTargetCard.yourTargetFitsYour',
    [TargetNote.CutHeldBack]: 'settings.adaptiveTargetCard.cutHeldBack',
    [TargetNote.NextWeek]: 'settings.adaptiveTargetCard.noNewSuggestion',
  } as const;
}

export function AdaptiveTargetCard() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const adaptive = useAdaptiveTarget();
  const navigation = useRootNavigation();
  const { formatWeight } = useUnits();
  const [info, setInfo] = useState(false);
  const e = adaptive.estimate;
  const tracked = adaptive.access !== TargetAccess.NotTracked;

  return (
    <>
      <GroupLabel>{t('settings.adaptiveTargetCard.adaptiveTarget')}</GroupLabel>
      <Group>
        {/* Only where it would work once bought. */}
        {adaptive.access === TargetAccess.Locked ? (
          <Row
            title={t('settings.adaptiveTargetCard.adaptMyTarget')}
            sub={
              settings.showCalories
                ? t('settings.adaptiveTargetCard.comesWithTernPlus')
                : t('settings.adaptiveTargetCard.countsHidden')
            }
            chevron={settings.showCalories}
            onPress={
              settings.showCalories
                ? () => navigation.navigate('Plus', { showTarget: true })
                : undefined
            }
          />
        ) : (
          <ToggleRow
            title={t('settings.adaptiveTargetCard.adaptMyTarget')}
            sub={
              tracked
                ? t('settings.adaptiveTargetCard.learnsHowMuchEnergy')
                : t('settings.adaptiveTargetCard.needsWeightTracked')
            }
            on={tracked && settings.adaptTarget}
            onToggle={(v) =>
              tracked &&
              updateSettings({
                adaptTarget: v,
                // Someone who has used the switch needn't be told about it on Today.
                onboarding: {
                  ...settings.onboarding,
                  estimateOfferHidden: true,
                },
              })
            }
          />
        )}
      </Group>

      {adaptive.access === TargetAccess.On ? (
        <>
          <Text style={s.label}>
            {t('settings.adaptiveTargetCard.aimingTo')}
          </Text>
          <SegmentedControl
            options={AimChoices.AIMS}
            value={settings.askAim ? null : settings.aim}
            // A new aim is a new question: this week's earlier answer no longer hides it.
            onChange={(aim) =>
              updateSettings({ aim, askAim: false, lastSuggestionWeek: null })
            }
            label={(a) => AIM_LABEL[a]}
          />

          {settings.askAim ? (
            <Text style={s.label}>
              {t('settings.adaptiveTargetCard.pickAnAim')}
            </Text>
          ) : null}

          {settings.showCalories ? (
            <View style={s.card}>
              {e === null && !adaptive.failed && (
                <Text style={s.sub}>
                  {t('settings.adaptiveTargetCard.workingItOut')}
                </Text>
              )}
              {e === null && adaptive.failed && (
                <>
                  <Text style={s.sub}>
                    {t('settings.adaptiveTargetCard.couldNotReadLog')}
                  </Text>
                  <LinkButton
                    label={t('settings.adaptiveTargetCard.tryAgain')}
                    onPress={adaptive.retry}
                  />
                </>
              )}
              {e !== null && e.status === EnergyStatus.Learning && (
                <>
                  <Text style={s.title}>
                    {t('settings.adaptiveTargetCard.learningYourEnergyUse')}
                  </Text>
                  <Text style={s.sub}>
                    {t('settings.adaptiveTargetCard.ofDaysLoggedOf', {
                      loggedDays: e.loggedDays,
                      neededDays: e.neededDays,
                      weighIns: e.weighIns,
                      neededWeighIns: e.neededWeighIns,
                      windowDays: AdaptiveTarget.WINDOW_DAYS,
                    })}
                  </Text>
                  <View style={{ marginTop: space.sm }}>
                    <ProgressBar
                      value={Math.min(
                        e.loggedDays / e.neededDays,
                        e.weighIns / e.neededWeighIns,
                        1,
                      )}
                      color={colors.aurora}
                    />
                  </View>
                  <Text style={[s.sub, { marginTop: space.sm }]}>
                    {t('settings.adaptiveTargetCard.untilThenYourTarget')}
                  </Text>
                </>
              )}
              {e !== null && e.status !== EnergyStatus.Learning && (
                <>
                  <Text style={s.title}>
                    {t('settings.adaptiveTargetCard.youUseAboutA', {
                      kcal: formatNumber(e.kcal),
                    })}
                  </Text>
                  <Text style={s.sub}>
                    {t(driftKey(e.trendChangeLb), {
                      windowDays: AdaptiveTarget.WINDOW_DAYS,
                      meanIntake: formatNumber(e.meanIntake),
                      weight: formatWeight(Math.abs(e.trendChangeLb), 1),
                      low: formatNumber(e.low),
                      high: formatNumber(e.high),
                    })}
                  </Text>
                  {adaptive.suggestion !== null && (
                    <View style={s.suggest}>
                      <Text style={s.title}>
                        {t('settings.adaptiveTargetCard.suggestedTarget', {
                          suggestion: formatNumber(adaptive.suggestion),
                        })}
                      </Text>
                      <PaceReason gap={adaptive.paceGap} style={s.sub} />
                      <View style={s.actions}>
                        <Pressable
                          style={s.use}
                          onPress={adaptive.apply}
                          accessibilityRole='button'
                        >
                          <Text style={s.useText}>
                            {t('settings.adaptiveTargetCard.use', {
                              suggestion: formatNumber(adaptive.suggestion),
                            })}
                          </Text>
                        </Pressable>
                        <Pressable
                          onPress={adaptive.dismiss}
                          hitSlop={8}
                          accessibilityRole='button'
                        >
                          <Text style={s.notNow}>
                            {t('shared.action.notNow')}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  )}
                  {adaptive.note !== TargetNote.None && (
                    <Text style={[s.sub, { marginTop: space.sm }]}>
                      {t(AimChoices.NOTE_KEY[adaptive.note])}
                    </Text>
                  )}
                </>
              )}
              <Pressable
                onPress={() => setInfo(true)}
                hitSlop={8}
                accessibilityRole='button'
              >
                <Text style={s.how}>
                  {t('settings.adaptiveTargetCard.howThisWorks')}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Text style={s.label}>
              {t('settings.adaptiveTargetCard.countsHidden')}
            </Text>
          )}
          <FootNote>
            {t('settings.adaptiveTargetCard.suggestionsChangeYourTarget')}
          </FootNote>
        </>
      ) : null}

      <BottomSheet visible={info} onClose={() => setInfo(false)}>
        <View style={s.sheetTop}>
          <Text style={s.sheetTitle}>
            {t('settings.adaptiveTargetCard.howTheAdaptiveTarget')}
          </Text>
          <Pressable
            accessibilityRole='button'
            onPress={() => setInfo(false)}
            hitSlop={10}
            accessibilityLabel={t('shared.action.close')}
          >
            <Text style={s.close}>×</Text>
          </Pressable>
        </View>
        <Text style={s.point}>
          {t('settings.adaptiveTargetCard.ternComparesWhatYouve', {
            windowDays: AdaptiveTarget.WINDOW_DAYS,
          })}
        </Text>
        <Text style={s.point}>
          {t('settings.adaptiveTargetCard.thatIncludesEverythingYou')}
        </Text>
        <Text style={s.point}>
          {t('settings.adaptiveTargetCard.itNeedsFullyLogged', {
            minLoggedDays: AdaptiveTarget.MIN_LOGGED_DAYS,
            windowDays: AdaptiveTarget.WINDOW_DAYS,
            minWeighIns: AdaptiveTarget.MIN_WEIGH_INS,
          })}
        </Text>
      </BottomSheet>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    label: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.ink2,
      marginTop: space.md,
      marginBottom: 6,
      marginLeft: space.xs,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: space.md,
    },
    title: { fontFamily: font.semibold, fontSize: 14, color: colors.ink },
    sub: {
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink2,
      marginTop: 4,
    },
    suggest: {
      marginTop: space.md,
      paddingTop: space.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      marginTop: space.sm,
    },
    use: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.md,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    useText: { fontFamily: font.bold, fontSize: 13, color: colors.onAction },
    notNow: { fontFamily: font.medium, fontSize: 13, color: colors.ink2 },
    how: {
      fontFamily: font.semibold,
      fontSize: 12.5,
      color: colors.coral,
      marginTop: space.md,
    },
    sheetTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: space.sm,
    },
    sheetTitle: typography.heading,
    close: { fontFamily: font.body, fontSize: 24, color: colors.ink3 },
    point: {
      fontFamily: font.body,
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.ink2,
      marginTop: space.sm,
    },
  }),
);

function driftKey(change: number) {
  if (change === 0)
    return 'settings.adaptiveTargetCard.lastDaysLoggedA' as const;
  if (change < 0)
    return 'settings.adaptiveTargetCard.lastDaysLoggedA2' as const;
  return 'settings.adaptiveTargetCard.lastDaysLoggedA3' as const;
}
