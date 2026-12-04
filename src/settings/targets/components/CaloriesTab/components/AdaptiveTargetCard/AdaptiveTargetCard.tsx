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
  SegmentedControl,
  ToggleRow,
} from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import { AdaptiveTarget } from '@/domain/food/models/energyBalance';
import { Aim, AIM_LABEL } from '@/domain/settings/models/aim';

const AIMS = Object.values(Aim);

export function AdaptiveTargetCard() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const adaptive = useAdaptiveTarget();
  const { formatWeight } = useUnits();
  const [info, setInfo] = useState(false);
  const e = adaptive.estimate;

  return (
    <>
      <GroupLabel>Adaptive target</GroupLabel>
      <Group>
        <ToggleRow
          title='Adapt my target'
          sub={
            adaptive.available
              ? 'Learns how much energy you use from your log and weight trend'
              : 'Needs weight tracked'
          }
          on={adaptive.available && settings.adaptTarget}
          onToggle={(v) =>
            adaptive.available && updateSettings({ adaptTarget: v })
          }
        />
      </Group>

      {adaptive.on ? (
        <>
          <Text style={s.label}>Aiming to</Text>
          <SegmentedControl
            options={AIMS}
            value={settings.aim}
            onChange={(aim) => updateSettings({ aim })}
            label={(a) => AIM_LABEL[a]}
          />

          <View style={s.card}>
            {e === null ? (
              <Text style={s.sub}>Working it out…</Text>
            ) : e.status === 'learning' ? (
              <>
                <Text style={s.title}>Learning your energy use</Text>
                <Text style={s.sub}>
                  {`${e.loggedDays} of ${e.neededDays} days logged · ${e.weighIns} of ${e.neededWeighIns} weigh-ins, over the last ${AdaptiveTarget.WINDOW_DAYS} days`}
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
                  Until then, your target stays as you set it.
                </Text>
              </>
            ) : (
              <>
                <Text
                  style={s.title}
                >{`You use about ${e.kcal.toLocaleString()} a day`}</Text>
                <Text style={s.sub}>
                  {`Last ${AdaptiveTarget.WINDOW_DAYS} days: logged ${e.meanIntake.toLocaleString()} a day on average, trend weight ${
                    e.trendChangeLb === 0
                      ? 'steady'
                      : `${e.trendChangeLb < 0 ? 'down' : 'up'} ${formatWeight(Math.abs(e.trendChangeLb), 1)}`
                  }. Likely between ${e.low.toLocaleString()} and ${e.high.toLocaleString()}.`}
                </Text>
                {adaptive.offer && adaptive.suggestion !== null ? (
                  <View style={s.suggest}>
                    <Text
                      style={s.title}
                    >{`Suggested target: ${adaptive.suggestion.toLocaleString()}`}</Text>
                    <View style={s.actions}>
                      <Pressable
                        style={s.use}
                        onPress={adaptive.apply}
                        accessibilityRole='button'
                      >
                        <Text
                          style={s.useText}
                        >{`Use ${adaptive.suggestion.toLocaleString()}`}</Text>
                      </Pressable>
                      <Pressable
                        onPress={adaptive.dismiss}
                        hitSlop={8}
                        accessibilityRole='button'
                      >
                        <Text style={s.notNow}>Not now</Text>
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <Text style={[s.sub, { marginTop: space.sm }]}>
                    Your target fits your aim for now.
                  </Text>
                )}
              </>
            )}
            <Pressable
              onPress={() => setInfo(true)}
              hitSlop={8}
              accessibilityRole='button'
            >
              <Text style={s.how}>How this works</Text>
            </Pressable>
          </View>
          <FootNote>
            Suggestions change your target by at most 100 a week and never apply
            on their own. Exercise is already in here, so workouts never add
            calories by themselves.
          </FootNote>
        </>
      ) : null}

      <BottomSheet visible={info} onClose={() => setInfo(false)}>
        <View style={s.sheetTop}>
          <Text style={s.sheetTitle}>How the adaptive target works</Text>
          <Pressable
            onPress={() => setInfo(false)}
            hitSlop={10}
            accessibilityLabel='Close'
          >
            <Text style={s.close}>×</Text>
          </Pressable>
        </View>
        <Text style={s.point}>
          {`Tern compares what you've logged over the last ${AdaptiveTarget.WINDOW_DAYS} days with how your trend weight moved, to work out how much you actually use.`}
        </Text>
        <Text style={s.point}>
          That includes everything you do, from workouts to walking, so it's
          often closer than an estimate for any single activity.
        </Text>
        <Text style={s.point}>
          {`It needs ${AdaptiveTarget.MIN_LOGGED_DAYS} fully logged days out of the last ${AdaptiveTarget.WINDOW_DAYS}, and at least ${AdaptiveTarget.MIN_WEIGH_INS} weigh-ins. Days with nothing logged are skipped. It never suggests below 1,200, or losing more than 1% of your weight a week.`}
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
