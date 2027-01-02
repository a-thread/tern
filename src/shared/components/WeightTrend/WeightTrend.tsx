import React from 'react';
import { Animated } from 'react-native';
import Svg, {
  Circle,
  G,
  Polyline,
  Polygon,
  Line,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useTheme } from '../../theme/useTheme';
import { useChartSelection } from '../../hooks/useChartSelection';
import { formatShortDate } from '../../utils/date';
import { ChartEdge } from '../../models/chartEdge';
import { ChartFrame } from '../ChartFrame/ChartFrame';
import { PointTapZones } from '../PointTapZones/PointTapZones';
import { t } from '../../i18n/i18n';
import { formatDecimal } from '../../i18n/formatNumber';
import { useEntrance } from '../../hooks/useEntrance';

const AnimatedPolyline = Animated.createAnimatedComponent(Polyline);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedG = Animated.createAnimatedComponent(G);

/** The band is the point: it shows daily noise as normal rather than as change. */
export function WeightTrend({
  trend,
  spread,
  height = 92,
  goal,
  days,
  formatValue = String,
}: {
  trend: number[];
  spread?: number;
  height?: number;
  /** Optional weight goal; renders a dashed moss reference line. */
  goal?: number;
  /** One per `trend` value; given, points become tappable. */
  days?: readonly string[];
  /** What a tapped point's value reads as ("172.4 lb"). */
  formatValue?: (value: number) => string;
}) {
  const { colors } = useTheme();
  const H = height;
  const tappable = days !== undefined && days.length === trend.length;
  const labels = tappable
    ? days.map((d, i) => `${formatShortDate(d)} · ${formatValue(trend[i])}`)
    : [];
  const { selected, toggle } = useChartSelection(labels);
  // The line draws itself, the shading rises under it and the latest point lands with a ping.
  const drawn = useEntrance(`${trend.length} ${days?.[0] ?? ''}`, 1300);
  if (trend.length === 0) return <Svg width='100%' height={H} />;
  const min = Math.min(...trend, goal ?? Infinity) - (spread ?? 0.8);
  const max = Math.max(...trend, goal ?? -Infinity) + (spread ?? 0.8);
  const range = max - min || 1;

  const draw = (W: number) => {
    const left = ChartEdge.INSET;
    const right = W - ChartEdge.INSET;
    // One reading has no line to draw: sit it in the middle instead of dividing by zero
    // (a NaN coordinate crashes react-native-svg natively, closing the whole app).
    const pt = (v: number, i: number) => {
      const x = ChartEdge.x(i, trend.length, W);
      const y = H - ((v - min) / range) * (H - 14) - 7;
      return [x, y] as const;
    };

    const line = trend.map((v, i) => pt(v, i).join(',')).join(' ');
    const area = `${left},${H} ${line} ${right},${H}`;

    const bandTop = trend
      .map((v, i) => pt(v + (spread ?? 0.6), i).join(','))
      .join(' ');
    const bandBottom = trend
      .map((v, i) => pt(v - (spread ?? 0.6), i))
      .reverse()
      .map((p) => p.join(','))
      .join(' ');

    const length = trend.reduce((sum, v, i) => {
      if (i === 0) return 0;
      const [x, y] = pt(v, i);
      const [px, py] = pt(trend[i - 1], i - 1);
      return sum + Math.hypot(x - px, y - py);
    }, 0);
    const during = (inputRange: number[], outputRange: number[]) =>
      drawn.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });

    const [lastX, lastY] = pt(trend[trend.length - 1], trend.length - 1);
    const picked = selected === null ? null : pt(trend[selected], selected);

    return (
      <Svg width='100%' height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs>
          <LinearGradient id='wfill' x1='0' y1='0' x2='0' y2='1'>
            <Stop
              offset='0%'
              stopColor={colors.waterLight}
              stopOpacity={0.75}
            />
            <Stop
              offset='100%'
              stopColor={colors.waterLight}
              stopOpacity={0.08}
            />
          </LinearGradient>
        </Defs>
        <AnimatedG opacity={during([0.25, 0.8], [0, 1])}>
          {spread ? (
            <Polygon
              points={`${bandTop} ${bandBottom}`}
              fill={colors.doveTint}
              opacity={0.75}
            />
          ) : null}
          <Polygon points={area} fill='url(#wfill)' />
        </AnimatedG>
        {goal !== undefined ? (
          <>
            <Line
              x1={left}
              y1={pt(goal, 0)[1]}
              x2={right}
              y2={pt(goal, 0)[1]}
              stroke={colors.kelp}
              strokeWidth={1.5}
              strokeDasharray='4 4'
            />
            <SvgText
              x={left + 4}
              y={pt(goal, 0)[1] - 4}
              fontSize={8.5}
              fill={colors.kelp}
            >
              {t('shared.weightTrend.goal', {
                number: formatDecimal(Number(goal.toFixed(1))),
              })}
            </SvgText>
          </>
        ) : null}
        <AnimatedPolyline
          points={line}
          fill='none'
          stroke={colors.water}
          strokeWidth={2.5}
          strokeDasharray={length || undefined}
          strokeDashoffset={during([0, 0.7], [length, 0])}
        />
        <AnimatedCircle
          cx={lastX}
          cy={lastY}
          r={during([0.68, 1], [3.8, 14])}
          fill='none'
          stroke={colors.water}
          strokeWidth={1.5}
          opacity={during([0.66, 0.68, 1], [0, 0.8, 0])}
        />
        <AnimatedCircle
          cx={lastX}
          cy={lastY}
          r={during([0.6, 0.72, 0.8], [0, 5.5, 3.8])}
          fill={colors.water}
        />
        {picked ? (
          <Circle
            cx={picked[0]}
            cy={picked[1]}
            r={5}
            fill={colors.card}
            stroke={colors.water}
            strokeWidth={2.5}
          />
        ) : null}
      </Svg>
    );
  };

  return (
    <ChartFrame>
      {(width) => (
        <>
          {draw(width)}
          {tappable ? (
            <PointTapZones
              labels={labels}
              selected={selected}
              onSelect={toggle}
            />
          ) : null}
        </>
      )}
    </ChartFrame>
  );
}
