import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { WeightTrend } from '@shared/components/WeightTrend/WeightTrend';
import { TrendRanges, TrendRange } from '../../models/trendRange';
import { TrendCard, TrendHeader } from '../TrendCard/TrendCard';
import { weightTrendDaysFor, weightTrendFor } from '../../models/weightTrend';
import { useTrendsNavigation } from '@/navigation/useAppNavigation';
import { useWeight } from '@/domain/weight/WeightContext';
import { signedChange } from '@/domain/weight/models/weightEntry';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { Frequency } from '@shared/models/frequency';
import { formatDecimal } from '@shared/i18n/formatNumber';

/** The smoothed weight line for the range and how far it moved. Tapping opens the weight detail. */
export function WeightTrendCard({ range }: { range: TrendRange }) {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useTrendsNavigation();
  const { settings } = useSettings();
  const { weightEntries, weightTrend } = useWeight();
  const { formatWeight, toDisplay, weightLabel } = useUnits();
  // Weekly weigh-ins never put two in a week, so the Week range looks back a month instead.
  const widened =
    range === TrendRange.Week && settings.weighInFrequency === Frequency.Weekly;
  const rangeDays = TrendRanges.DAYS[widened ? TrendRange.Month : range];
  const rangeTrend = weightTrendFor(weightEntries, rangeDays);
  const trendDays = weightTrendDaysFor(weightEntries, rangeDays);
  const trendLabel = widened
    ? t('trends.weight.trendLastMonth')
    : t('trends.weight.trend');
  const latest = weightTrend[weightTrend.length - 1];
  const delta =
    rangeTrend.length > 1
      ? rangeTrend[rangeTrend.length - 1] - rangeTrend[0]
      : 0;

  return (
    <TrendCard onPress={() => navigation.navigate('WeightDetail')}>
      {rangeTrend.length >= 2 ? (
        <>
          <TrendHeader
            title={t('trends.weight.title')}
            value={formatWeight(latest)}
            sub={
              settings.weightGoalLb === null
                ? trendLabel
                : `${trendLabel} · ${t('trends.weight.fromGoal', { amount: `${formatDecimal(Math.abs(toDisplay(latest - settings.weightGoalLb)).toFixed(1))} ${weightLabel}` })}`
            }
            delta={{
              text: signedChange(toDisplay(delta)),
              bg: colors.waterTint,
              color: colors.water,
            }}
          />
          <WeightTrend
            trend={rangeTrend.map(toDisplay)}
            days={trendDays}
            formatValue={(v) =>
              t('trends.weight.point', {
                weight: `${formatDecimal(v.toFixed(1))} ${weightLabel}`,
              })
            }
            spread={toDisplay(1.3)}
            goal={
              settings.weightGoalLb === null
                ? undefined
                : toDisplay(settings.weightGoalLb)
            }
          />
          <Text style={s.legendNote}>{t('trends.weight.band')}</Text>
        </>
      ) : (
        <View style={s.empty}>
          <Icon name='chart-bar' size={36} color={colors.dove} />
          <Text style={s.emptyTitle}>{t('trends.weight.emptyTitle')}</Text>
          <Text style={s.emptyBody}>
            {weightEntries.length > rangeTrend.length
              ? t('trends.weight.emptyLongerRange')
              : t('trends.weight.emptyLogMore')}
          </Text>
        </View>
      )}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    legendNote: {
      fontFamily: font.body,
      fontSize: 10.5,
      color: colors.ink3,
      marginTop: 6,
      lineHeight: 15,
    },
    empty: { alignItems: 'center', paddingVertical: 10 },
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
