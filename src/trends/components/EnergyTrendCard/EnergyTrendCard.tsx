import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { PointTapZones } from '@shared/components/PointTapZones/PointTapZones';
import { TrendCard, TrendFigure } from '../TrendCard/TrendCard';
import { LoadState, useFocusLoad } from '../../hooks/useFocusLoad';
import { TrendLoadFailed } from '../TrendLoadFailed/TrendLoadFailed';
import { useDayKey } from '@shared/hooks/useDayKey';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { addDays } from '@shared/utils/date';
import { useFood } from '@/domain/food/FoodContext';
import { useWeight } from '@/domain/weight/WeightContext';
import { useUnwellDays } from '@/domain/unwell-days/UnwellDaysContext';
import {
  AdaptiveTarget,
  unwellExclusion,
  weeklyEnergy,
  type EnergyWeek,
} from '@/domain/food/models/energyBalance';
import { energyWeekLabel } from './models/energyWeekLabel';
import { formatNumber } from '@shared/i18n/formatNumber';

class EnergyChart {
  static readonly WEEKS = 8;
  static readonly W = 300;
  static readonly H = 90;
}

/** Why the adaptive target moves; shown while it's on. */
export function EnergyTrendCard({
  refreshKey = 0,
}: {
  /** Bump to read the history again (pull to refresh). */
  refreshKey?: number;
} = {}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { loadHistory, loadSkippedHistory, foodLog } = useFood();
  const { weightEntries } = useWeight();
  const { days: unwellDays } = useUnwellDays();
  const excludedDays = useMemo(() => unwellExclusion(unwellDays), [unwellDays]);
  const today = useDayKey();
  const [weeks, setWeeks] = useState<EnergyWeek[]>([]);

  const from = addDays(
    today,
    -(EnergyChart.WEEKS * 7 + AdaptiveTarget.WINDOW_DAYS + 1),
  );
  const to = addDays(today, -1);
  const { state, retry } = useFocusLoad(
    () => Promise.all([loadHistory(from, to), loadSkippedHistory(from, to)]),
    ([foodByDay, skippedByDay]) =>
      setWeeks(
        weeklyEnergy({
          foodByDay,
          skippedByDay,
          weighs: weightEntries,
          today,
          weeks: EnergyChart.WEEKS,
          excludedDays,
        }),
      ),
    [
      loadHistory,
      loadSkippedHistory,
      weightEntries,
      excludedDays,
      today,
      foodLog.length,
      refreshKey,
    ], // foodLog.length: read again after logging
    'Could not load the energy estimate',
  );

  const values = weeks
    .flatMap((w) => [w.burn, w.intake])
    .filter((v): v is number => v !== null);
  const latest = [...weeks].reverse().find((w) => w.burn !== null);
  const lo = values.length ? Math.min(...values) - 100 : 0;
  const hi = values.length ? Math.max(...values) + 100 : 1;
  const x = (i: number) => (i / Math.max(weeks.length - 1, 1)) * EnergyChart.W;
  const y = (v: number) =>
    EnergyChart.H - ((v - lo) / (hi - lo)) * EnergyChart.H;
  const line = (key: 'burn' | 'intake') =>
    weeks
      .map((w, i) =>
        w[key] === null
          ? null
          : `${x(i).toFixed(1)},${y(w[key] as number).toFixed(1)}`,
      )
      .filter(Boolean)
      .join(' ');
  const labels = weeks.map((w) => energyWeekLabel(w));
  const { selected, toggle } = useChartSelection(labels);
  // The tapped week: a rule down the chart, and a dot on each line that has a value there.
  const pickedX = selected === null ? null : x(selected);
  const pickedDots: { v: number; color: string }[] = [];
  if (selected !== null) {
    const { burn, intake } = weeks[selected];
    if (burn !== null) pickedDots.push({ v: burn, color: colors.aurora });
    if (intake !== null) pickedDots.push({ v: intake, color: colors.sunDeep });
  }

  if (state === LoadState.Failed) {
    return (
      <TrendCard title={t('trends.energy.title')}>
        <TrendLoadFailed onRetry={retry} />
      </TrendCard>
    );
  }

  const sub = latest?.burn
    ? t('trends.energy.period', { weeks: EnergyChart.WEEKS })
    : t('trends.energy.learning', {
        days: AdaptiveTarget.MIN_LOGGED_DAYS,
        weighIns: AdaptiveTarget.MIN_WEIGH_INS,
      });

  return (
    <TrendCard title={t('trends.energy.title')}>
      <TrendFigure
        value={
          latest?.burn
            ? t('trends.energy.perDay', {
                calories: formatNumber(latest.burn),
              })
            : '—'
        }
        sub={state === LoadState.Loading ? ' ' : sub}
      />
      {values.length ? (
        <View style={{ marginTop: space.sm }}>
          <View>
            <Svg
              viewBox={`0 0 ${EnergyChart.W} ${EnergyChart.H}`}
              width='100%'
              height={EnergyChart.H}
              accessibilityLabel={t('trends.energy.chart')}
            >
              {[0.25, 0.5, 0.75].map((f) => (
                <Line
                  key={f}
                  x1={0}
                  x2={EnergyChart.W}
                  y1={EnergyChart.H * f}
                  y2={EnergyChart.H * f}
                  stroke={colors.border}
                  strokeWidth={1}
                />
              ))}
              <Polyline
                points={line('burn')}
                fill='none'
                stroke={colors.aurora}
                strokeWidth={2.5}
              />
              <Polyline
                points={line('intake')}
                fill='none'
                stroke={colors.sunDeep}
                strokeWidth={2}
                strokeDasharray='5 4'
              />
              {pickedX !== null ? (
                <Line
                  x1={pickedX}
                  x2={pickedX}
                  y1={0}
                  y2={EnergyChart.H}
                  stroke={colors.ink3}
                  strokeWidth={1}
                />
              ) : null}
              {pickedX !== null
                ? pickedDots.map((d) => (
                    <Circle
                      key={d.color}
                      cx={pickedX}
                      cy={y(d.v)}
                      r={4}
                      fill={d.color}
                    />
                  ))
                : null}
            </Svg>
            <PointTapZones
              labels={labels}
              selected={selected}
              onSelect={toggle}
              viewBoxWidth={EnergyChart.W}
            />
          </View>
          <Text style={s.legend}>
            <Text style={{ color: colors.aurora }}>━ </Text>
            {t('trends.energy.legendUse')}
            {'   '}
            <Text style={{ color: colors.sunDeep }}>┅ </Text>
            {t('trends.energy.legendLogged')}
          </Text>
        </View>
      ) : null}
    </TrendCard>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    legend: { ...typography.small, marginTop: 6 },
  }),
);
