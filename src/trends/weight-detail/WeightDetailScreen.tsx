import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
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
import { Insight } from '../components/Insight/Insight';
import { LegendDot } from '../components/LegendDot/LegendDot';
import { WeightTrend } from '@shared/components/WeightTrend/WeightTrend';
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

enum WeightRange {
  Month = 'month',
  SixMonths = 'sixMonths',
  All = 'all',
}

class WeightRanges {
  static readonly RANGES = Object.values(WeightRange);
  static readonly RANGE_DAYS: Record<WeightRange, number> = {
    [WeightRange.Month]: 30,
    [WeightRange.SixMonths]: 180,
    [WeightRange.All]: Infinity,
  };
}

export default function WeightDetailScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<WeightRange>(WeightRange.SixMonths);
  const { weightEntries, weightTrend: overallTrend } = useWeight();
  const { settings } = useSettings();
  const { formatWeight, formatGoal, toDisplay } = useUnits();

  // The line follows the range; the headline weight is always the latest.
  const weightTrend = weightTrendFor(
    weightEntries,
    WeightRanges.RANGE_DAYS[range],
  );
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
        title={t('trends.weight.title')}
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
          options={WeightRanges.RANGES}
          label={(option) => t(`trends.range.tab.${option}`)}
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
                      ? t('trends.weight.trend')
                      : t('trends.weight.trendWithGoal', {
                          goal: formatGoal(goal),
                        })}
                  </Text>
                </View>
                <View style={s.delta}>
                  <Text style={s.deltaText}>
                    {change === signedChange(0)
                      ? t('trends.weight.noChange')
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
                <LegendDot
                  color={colors.water}
                  label={t('trends.legend.trend')}
                />
                <LegendDot
                  color={colors.doveTint}
                  label={t('trends.legend.dailyRange')}
                />
                {goal === null ? null : (
                  <LegendDot
                    color={colors.kelp}
                    label={t('trends.legend.goal')}
                  />
                )}
              </View>
            </>
          ) : (
            <View style={s.emptyWeight}>
              <Icon name='chart-bar' size={36} color={colors.dove} />
              <Text style={s.emptyTitle}>{t('trends.weight.emptyTitle')}</Text>
              <Text style={s.emptyBody}>
                {weightEntries.length > weightTrend.length
                  ? t('trends.weight.emptyLongerRange')
                  : t('trends.weight.emptyLogMore')}
              </Text>
            </View>
          )}
        </Card>

        {hasTrend ? (
          <Insight
            icon={<Icon name='trending-up' size={15} color={colors.water} />}
          >
            {t('trends.weight.bandWidth', { width: formatWeight(spread * 2) })}
          </Insight>
        ) : null}

        <GroupLabel>{t('trends.weight.entries')}</GroupLabel>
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
              title={t('trends.weight.noEntries')}
              sub={t('trends.weight.logFirst')}
            />
          )}
        </Card>

        <FootNote>{t('trends.weight.note')}</FootNote>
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
