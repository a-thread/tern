import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Polyline } from 'react-native-svg';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { ChartFrame } from '@shared/components/ChartFrame/ChartFrame';
import { PointTapZones } from '@shared/components/PointTapZones/PointTapZones';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { ChartEdge } from '@shared/models/chartEdge';
import type { TrendRange } from '@shared/models/trendRange';
import type { EnergyPoint } from '@/domain/food/models/energyBalance';
import { energyPointLabel } from '../../models/energyPointLabel';
import { DateAxis } from './components/DateAxis/DateAxis';
import { EnergyChartSize, energyShape } from './models/energyShape';

const { H } = EnergyChartSize;

/** The band is the point: movement inside it may only be noise. */
export function EnergyChart({
  points,
  range,
}: {
  points: readonly EnergyPoint[];
  range: TrendRange;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const labels = points.map(energyPointLabel);
  const { selected, toggle } = useChartSelection(labels);
  const draw = (W: number) => {
    const { dots, runs } = energyShape(points, W);
    const picked = selected === null ? null : dots[selected];
    const latest = dots[dots.length - 1];
    return (
      <Svg
        viewBox={`0 0 ${W} ${H}`}
        width='100%'
        height={H}
        accessibilityLabel={t('trends.energy.chart')}
      >
        {[0.25, 0.5, 0.75].map((f) => (
          <Line
            key={f}
            x1={ChartEdge.INSET}
            x2={W - ChartEdge.INSET}
            y1={H * f}
            y2={H * f}
            stroke={colors.border}
            strokeWidth={1}
          />
        ))}
        {runs.map((run) =>
          run.dots.length > 1 ? (
            <React.Fragment key={run.dots[0].x}>
              <Polygon points={run.band} fill={colors.auroraTint} />
              <Polyline
                points={run.logged}
                fill='none'
                stroke={colors.sunDeep}
                strokeWidth={2}
                strokeDasharray='5 4'
              />
              <Polyline
                points={run.use}
                fill='none'
                stroke={colors.aurora}
                strokeWidth={2.5}
              />
            </React.Fragment>
          ) : (
            // One estimate on its own has no line to draw, so its band is an upright bar.
            <React.Fragment key={run.dots[0].x}>
              <Line
                x1={run.dots[0].x}
                x2={run.dots[0].x}
                y1={run.dots[0].high}
                y2={run.dots[0].low}
                stroke={colors.auroraTint}
                strokeWidth={10}
              />
              <Circle
                cx={run.dots[0].x}
                cy={run.dots[0].logged}
                r={3}
                fill={colors.sunDeep}
              />
              <Circle
                cx={run.dots[0].x}
                cy={run.dots[0].use}
                r={3}
                fill={colors.aurora}
              />
            </React.Fragment>
          ),
        )}
        {latest ? (
          <Circle cx={latest.x} cy={latest.use} r={3.8} fill={colors.aurora} />
        ) : null}
        {picked ? (
          <>
            <Line
              x1={picked.x}
              x2={picked.x}
              y1={0}
              y2={H}
              stroke={colors.ink3}
              strokeWidth={1}
            />
            <Circle cx={picked.x} cy={picked.use} r={4} fill={colors.aurora} />
            <Circle
              cx={picked.x}
              cy={picked.logged}
              r={4}
              fill={colors.sunDeep}
            />
          </>
        ) : null}
      </Svg>
    );
  };

  return (
    <View style={s.chart}>
      <ChartFrame>
        {(width) => (
          <>
            <View>
              {draw(width)}
              <PointTapZones
                labels={labels}
                selected={selected}
                onSelect={toggle}
              />
            </View>
            <DateAxis
              days={points.map((p) => p.day)}
              range={range}
              width={width}
            />
          </>
        )}
      </ChartFrame>
      <Text style={s.note}>
        <Text style={{ color: colors.aurora }}>━ </Text>
        {t('trends.energy.legendUse')}
        {'   '}
        <Text style={{ color: colors.sunDeep }}>┅ </Text>
        {t('trends.energy.legendLogged')}
      </Text>
      <Text style={s.note}>{t('trends.energy.band')}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    chart: { marginTop: space.sm },
    note: { ...typography.small, marginTop: 6 },
  }),
);
