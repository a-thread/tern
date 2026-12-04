import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Card,
  GroupLabel,
  Row,
  FootNote,
  PushHeader,
  SegmentedControl,
  Icon,
} from '@shared/components/ui';
import { Insight } from '../components/Insight';
import { LegendDot } from '../components/LegendDot';
import { WeightTrend } from '@shared/components/WeightTrend';
import { useWeight } from '../../domain/weight/WeightContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useUnits } from '../../domain/settings/hooks/useUnits';
import {
  formatLoggedAt,
  signedChange,
} from '../../domain/weight/models/weightEntry';
import { weightTrendFor } from '../models/weightTrend';
import type { TrendsStackParamList } from '../navigation';

type Props = NativeStackScreenProps<TrendsStackParamList, 'WeightDetail'>;

const RANGES = ['Month', '6 months', 'All'] as const;
const RANGE_DAYS = { Month: 30, '6 months': 180, All: Infinity } as const;

export default function WeightDetailScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<(typeof RANGES)[number]>('6 months');
  const { weightEntries, weightTrend: overallTrend } = useWeight();
  const { settings } = useSettings();
  const { formatWeight, formatGoal, toDisplay } = useUnits();

  // The line follows the range; the headline weight is always the latest.
  const weightTrend = weightTrendFor(weightEntries, RANGE_DAYS[range]);
  const latest = overallTrend[overallTrend.length - 1];
  const delta =
    weightTrend.length > 1
      ? weightTrend[weightTrend.length - 1] - weightTrend[0]
      : 0;
  const spread = 1.3; // lb, either side of the trend
  const hasTrend = weightTrend.length >= 2;
  const goal = settings.weightGoalLb;
  const change = signedChange(toDisplay(delta));

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title='Weight'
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
          options={RANGES}
          value={range}
          onChange={setRange}
          style={s.seg}
        />

        <Card style={{ marginBottom: space.md }}>
          {hasTrend ? (
            <>
              <View style={s.metricTop}>
                <View>
                  <Text style={s.metricValue}>{formatWeight(latest)}</Text>
                  <Text style={s.metricSub}>
                    {goal === null
                      ? 'Trend'
                      : `Trend · goal ${formatGoal(goal)}`}
                  </Text>
                </View>
                <View style={s.delta}>
                  <Text style={s.deltaText}>
                    {change === signedChange(0)
                      ? 'No change'
                      : `${change[0]}${formatWeight(Math.abs(delta))}`}
                  </Text>
                </View>
              </View>
              <WeightTrend
                trend={weightTrend.map(toDisplay)}
                spread={toDisplay(spread)}
                height={110}
                goal={goal === null ? undefined : toDisplay(goal)}
              />
              <View style={s.legend}>
                <LegendDot color={colors.water} label='trend' />
                <LegendDot color={colors.doveTint} label='daily range' />
                {goal === null ? null : (
                  <LegendDot color={colors.kelp} label='goal' />
                )}
              </View>
            </>
          ) : (
            <View style={s.emptyWeight}>
              <Icon name='chart-bar' size={36} color={colors.dove} />
              <Text style={s.emptyTitle}>Not enough weigh-ins here yet</Text>
              <Text style={s.emptyBody}>
                {'Log at least two weigh-ins in this range to see a trend.'}
                {weightEntries.length > weightTrend.length
                  ? ' Try a longer range.'
                  : ' Tern can then draw a line that filters out daily noise.'}
              </Text>
            </View>
          )}
        </Card>

        {hasTrend ? (
          <Insight
            icon={<Icon name='trending-up' size={15} color={colors.water} />}
          >
            {`The shaded band shows a typical day-to-day swing, about ${formatWeight(spread * 2)} wide. That's normal fluctuation, not change.`}
          </Insight>
        ) : null}

        <GroupLabel>Entries</GroupLabel>
        <Card style={{ padding: 0 }}>
          {weightEntries.length ? (
            weightEntries.map((entry) => (
              <Row
                key={entry.id}
                title={formatWeight(entry.lb)}
                sub={formatLoggedAt(entry.loggedAt)}
              />
            ))
          ) : (
            <Row
              title='No entries yet'
              sub='Log your first weight from Today'
            />
          )}
        </Card>

        <FootNote>
          Weight moves for many reasons — sleep, salt, hydration, time of day.
          The trend line is the part worth watching.
        </FootNote>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    seg: {
      marginVertical: space.md,
    },
    metricTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    metricValue: {
      fontFamily: font.displayMedium,
      fontSize: 30,
      color: colors.ink,
    },
    metricSub: { ...typography.caption, marginTop: 2 },
    delta: {
      backgroundColor: colors.waterTint,
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    deltaText: {
      fontFamily: font.semibold,
      fontSize: 11.5,
      color: colors.water,
    },
    legend: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 14,
      marginTop: space.sm,
    },
    emptyWeight: { alignItems: 'center', paddingVertical: 10 },
    emptyTitle: {
      fontFamily: font.display,
      fontSize: 16,
      color: colors.ink,
      marginTop: 10,
      marginBottom: 7,
    },
    emptyBody: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.ink2,
      textAlign: 'center',
      lineHeight: 18,
    },
  }),
);
