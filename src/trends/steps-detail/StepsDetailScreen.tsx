import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { TrendRanges, TrendRange } from '../models/trendRange';
import {
  Card,
  GroupLabel,
  Row,
  FootNote,
  PushHeader,
  SegmentedControl,
} from '@shared/components/ui';
import { DayStateLegend } from '../components/DayStateLegend/DayStateLegend';
import { StepBars } from '../components/StepBars';
import { ConsistencyGrid } from '../components/ConsistencyGrid/ConsistencyGrid';
import { useActivity } from '../../domain/activity/ActivityContext';
import { weekdayName } from '@shared/utils/date';
import { useSettings } from '../../domain/settings/SettingsContext';
import { bucketSteps, stepsValue } from '../models/stepBars';
import {
  longestConsecutiveStreak,
  summarizeSteps,
} from '../models/stepsSummary';
import type { TrendsStackParamList } from '../navigation';
import { noStepsNote } from '../models/noStepsNote';
import { dayHighlights } from './models/dayHighlights';
import { DayState } from '@shared/models/dayState';

type Props = NativeStackScreenProps<TrendsStackParamList, 'StepsDetail'>;

export default function StepsDetailScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<TrendRange>(TrendRange.Month);
  const { settings } = useSettings();

  const { days, status, stepsReadable } = useActivity();

  const inRange = days.slice(-TrendRanges.DAYS[range]);
  const { average } = summarizeSteps(days, TrendRanges.DAYS[range]);
  // A rest day on which the goal was reached anyway counts as a goal day here.
  const goalDays = inRange.filter((d) => d.reachedGoal).length;
  const restDays = inRange.filter(
    (d) => d.state === DayState.Rest && !d.reachedGoal,
  ).length;
  const streak = longestConsecutiveStreak(inRange);

  const last7 = days.slice(-7);
  const bars = bucketSteps(days, range);
  const { strongest: best, quietest } = dayHighlights(last7);
  const rangeLabel = TrendRanges.LABEL[range];

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title='Steps'
        backLabel='Trends'
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <SegmentedControl
          options={TrendRanges.ALL}
          value={range}
          onChange={setRange}
          style={s.seg}
        />

        <Card style={{ marginBottom: space.md }}>
          <Text style={s.metricValue}>
            {average === null ? '—' : average.toLocaleString()}
          </Text>
          <Text style={s.metricSub}>daily average {rangeLabel}</Text>
          {stepsReadable ? (
            <StepBars
              days={bars}
              goal={settings.stepGoal}
              height={88}
              showLabels={range !== TrendRange.Month}
              formatValue={stepsValue}
            />
          ) : (
            <Text style={s.metricSub}>
              {noStepsNote(status, settings.healthData.readSteps)}
            </Text>
          )}

          <View style={s.statGrid}>
            <StatBox value={goalDays} label='goal days' />
            <StatBox value={restDays} label='rest days' />
            <StatBox value={streak} label='longest streak' />
          </View>
        </Card>

        <GroupLabel>Consistency</GroupLabel>
        <Card>
          <Text style={s.metricSub}>
            {range === TrendRange.SixMonths
              ? 'Last 6 months'
              : `Last ${TrendRanges.DAYS[range]} days`}
          </Text>
          <ConsistencyGrid days={inRange} />
          <DayStateLegend
            frozen={inRange.some((d) => d.state === DayState.Frozen)}
            style={s.legend}
          />
        </Card>

        {best ? (
          <>
            {/* The seven days up to today, not Monday to Sunday like Today's week strip. */}
            <GroupLabel>Last 7 days</GroupLabel>
            <Card style={{ padding: 0 }}>
              <Row
                title={weekdayName(best.day)}
                sub={`${best.steps.toLocaleString()} steps — your strongest day`}
              />
              {quietest ? (
                <Row
                  title={weekdayName(quietest.day)}
                  sub={`${quietest.steps.toLocaleString()} steps — your quietest`}
                />
              ) : null}
            </Card>
          </>
        ) : null}

        <FootNote>
          Patterns like these are just information — useful for planning, not a
          reason to push harder on a slow day.
        </FootNote>
      </ScrollView>
    </View>
  );
}

function StatBox({ value, label }: { value: number; label: string }) {
  const s = useStyles();
  return (
    <View style={s.statBox}>
      <Text style={s.statVal}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    seg: {
      marginVertical: space.md,
    },
    metricValue: {
      fontFamily: font.displayMedium,
      fontSize: 30,
      color: colors.ink,
    },
    metricSub: typography.caption,
    statGrid: { flexDirection: 'row', gap: 8, marginTop: space.md },
    statBox: {
      flex: 1,
      backgroundColor: colors.paper,
      borderRadius: radius.sm + 2,
      padding: 9,
      alignItems: 'center',
    },
    statVal: { fontFamily: font.bold, fontSize: 15, color: colors.ink },
    statLabel: typography.small,
    legend: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: 14,
      marginTop: space.sm,
    },
  }),
);
