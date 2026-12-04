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
        title='Rest days'
        backLabel='Back'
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
            Arctic terns stop for weeks at a time mid-migration to rest and
            refuel. Rest days work the same way here: they're part of the route,
            not a break from it.
          </Text>
        </View>

        <GroupLabel>Allowance</GroupLabel>
        <Group>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>Rest days per week</Text>
              <Text style={s.rowSub}>Unused ones don't carry over</Text>
            </View>
            <Stepper
              value={settings.restDaysPerWeek}
              onDecrement={() => stepAllowance(-1)}
              onIncrement={() => stepAllowance(1)}
              valueMinWidth={26}
            />
          </View>
          <ToggleRow
            title='Auto-detect'
            sub='Count a past day under your goal as rest, within your allowance'
            on={settings.autoDetectRestDays}
            onToggle={(v) => updateSettings({ autoDetectRestDays: v })}
          />
        </Group>

        <GroupLabel>What a rest day does</GroupLabel>
        <Group>
          <InfoRow
            text='Keeps your streak'
            sub="The count holds; it doesn't increase"
          />
          <InfoRow
            text='Earns 10 waypoints'
            sub={
              settings.trackMovement
                ? "Resting counts as showing up. It stays a rest day even if you reach your step or movement goal, and you earn the goal's waypoints too."
                : "Resting counts as showing up. It stays a rest day even if you reach your step goal, and you earn the goal's waypoints too."
            }
          />
          <View style={s.row}>
            <IconBadge bg={colors.driftwoodTint}>
              <Icon name='minus' size={16} color={colors.driftwood} />
            </IconBadge>
            <View style={{ flex: 1 }}>
              <Text style={s.rowTitle}>Shows in driftwood</Text>
              <Text style={s.rowSub}>
                Distinct from a day under your goal on your charts
              </Text>
            </View>
          </View>
        </Group>

        <GroupLabel>Streak freezes</GroupLabel>
        <Group>
          <InfoRow
            text={
              freezes === 0
                ? 'No freezes right now'
                : `${freezes} ${freezes === 1 ? 'freeze' : 'freezes'} ready`
            }
            sub='Held for the next day that would break your streak'
          />
          <InfoRow
            text={`Earn one every ${StreakFreezes.EVERY} days`}
            sub={`For every ${StreakFreezes.EVERY} days in a row you hit your goal. Hold up to ${StreakFreezes.MAX}.`}
          />
          <InfoRow
            text='Used for you'
            sub='Miss a day and one covers it, so your streak carries on. Covered days show in blue.'
          />
        </Group>

        <GroupLabel>When rest days run out</GroupLabel>
        <View style={s.card}>
          <Text style={s.intro}>
            Running out of rest days never erases your waypoints or history.
            Your streak just starts over, unless a freeze covers the day.
          </Text>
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
      paddingVertical: 12,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
  }),
);
