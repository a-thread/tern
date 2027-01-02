import React from 'react';
import { Animated } from 'react-native';
import Svg, {
  Circle,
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
import { useDrawIn } from './hooks/useDrawIn';

const AnimatedPolygon = Animated.createAnimatedComponent(Polygon);
const AnimatedPolyline = Animated.createAnimatedComponent(Polyline);
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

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
  // The usual swing shows first and the line follows, so no single reading leads.
  // Keyed on where the chart starts: a new span draws again, but a reading added to it doesn't
  // blank it.
  const drawn = useDrawIn(
    trend.length < 2 ? `${trend.length}` : `${days?.[0] ?? trend[0]}`,
  );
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

    let length = 0;
    for (let i = 1; i < trend.length; i++) {
      const [x, y] = pt(trend[i], i);
      const [px, py] = pt(trend[i - 1], i - 1);
      length += Math.hypot(x - px, y - py);
    }
    // A point over, so rounding can't leave the end of the line undrawn.
    const dash = Math.ceil(length) + 1;
    const during = (from: number, to: number, start: number, end: number) =>
      drawn.interpolate({
        inputRange: [from, to],
        outputRange: [start, end],
        extrapolate: 'clamp',
      });
    // With no band to wait for, the line starts at once.
    const lineFrom = spread ? 0.3 : 0;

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
        {spread ? (
          <AnimatedPolygon
            points={`${bandTop} ${bandBottom}`}
            fill={colors.doveTint}
            opacity={during(0, 0.35, 0, 0.75)}
          />
        ) : null}
        <AnimatedPolygon
          points={area}
          fill='url(#wfill)'
          opacity={during(0.65, 1, 0, 1)}
        />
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
          strokeDasharray={[dash, dash]}
          strokeDashoffset={during(lineFrom, 0.85, dash, 0)}
        />
        <AnimatedCircle
          cx={lastX}
          cy={lastY}
          r={3.8}
          fill={colors.water}
          opacity={during(0.8, 1, 0, 1)}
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
