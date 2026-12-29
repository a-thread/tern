import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { TrendRanges, TrendRange } from '@shared/models/trendRange';
import {
  Card,
  GroupLabel,
  Row,
  FootNote,
  PushHeader,
  SegmentedControl,
} from '@shared/components/ui';
import { DayStateLegend } from '../components/DayStateLegend/DayStateLegend';
import { StepBars } from '../components/StepBars/StepBars';
import { ConsistencyGrid } from '../components/ConsistencyGrid/ConsistencyGrid';
import { useActivity } from '../../domain/activity/ActivityContext';
import { weekdayName } from '@shared/utils/date';
import { useSettings } from '../../domain/settings/SettingsContext';
import { bucketSteps, stepsValue } from '../models/stepBars';
import {
  countHeldDays,
  longestConsecutiveStreak,
  summarizeSteps,
} from '../models/stepsSummary';
import type { TrendsStackParamList } from '../navigation';
import { noStepsNote } from '../models/noStepsNote';
import { dayHighlights } from './models/dayHighlights';
import { DayState } from '@shared/models/dayState';
import { formatNumber } from '@shared/i18n/formatNumber';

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
  const restDays = countHeldDays(inRange, DayState.Rest);
  const unwellDays = countHeldDays(inRange, DayState.Unwell);
  const streak = longestConsecutiveStreak(inRange);

  const last7 = days.slice(-7);
  const bars = bucketSteps(days, range);
  const { strongest: best, quietest } = dayHighlights(last7);

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('trends.steps.title')}
        backLabel={t('trends.title')}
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
          label={TrendRanges.tab}
          value={range}
          onChange={setRange}
          style={s.seg}
        />

        <Card style={{ marginBottom: space.md }}>
          <Text style={s.metricValue}>
            {average === null ? '—' : formatNumber(average)}
          </Text>
          <Text style={s.metricSub}>
            {t('trends.dailyAverage', { range: TrendRanges.inWords(range) })}
          </Text>
          {stepsReadable ? (
            <StepBars
              days={bars}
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
            <StatBox value={goalDays} label={t('trends.steps.goalDays')} />
            <StatBox value={restDays} label={t('trends.steps.restDays')} />
            {/* Only once there are some, so the usual three stay as wide as they were. */}
            {unwellDays > 0 ? (
              <StatBox
                value={unwellDays}
                label={t('trends.steps.unwellDays')}
              />
            ) : null}
            <StatBox value={streak} label={t('trends.steps.longestStreak')} />
          </View>
        </Card>

        <GroupLabel>{t('trends.consistency.title')}</GroupLabel>
        <Card>
          <Text style={s.metricSub}>{TrendRanges.heading(range)}</Text>
          <ConsistencyGrid days={inRange} />
          <DayStateLegend
            frozen={inRange.some((d) => d.state === DayState.Frozen)}
            unwell={inRange.some((d) => d.state === DayState.Unwell)}
            style={s.legend}
          />
        </Card>

        {best ? (
          <>
            {/* The seven days up to today, not Monday to Sunday like Today's week strip. */}
            <GroupLabel>{TrendRanges.heading(TrendRange.Week)}</GroupLabel>
            <Card style={{ padding: 0 }}>
              <Row
                title={weekdayName(best.day)}
                sub={t('trends.steps.strongest', {
                  steps: formatNumber(best.steps),
                })}
              />
              {quietest ? (
                <Row
                  title={weekdayName(quietest.day)}
                  sub={t('trends.steps.quietest', {
                    steps: formatNumber(quietest.steps),
                  })}
                />
              ) : null}
            </Card>
          </>
        ) : null}

        <FootNote>{t('trends.steps.note')}</FootNote>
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
    statGrid: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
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
