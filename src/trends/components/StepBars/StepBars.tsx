import React from 'react';
import { Animated, View, Text, StyleSheet, Pressable } from 'react-native';
import { useEntrance } from './hooks/useEntrance';
import { popIn } from './utils/popIn';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { GoalGlint } from './components/GoalGlint/GoalGlint';
import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { ChartTip } from '@shared/components/ChartTip/ChartTip';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { LegendDot } from '../LegendDot/LegendDot';
import { DayStateLegend } from '../DayStateLegend/DayStateLegend';
import { DayStateLook } from '../../utils/dayStateStyle';
import { DayState } from '@shared/models/dayState';
import { barDate, type DaySpan } from '../../models/barDate';
import { useDayNotes } from '@/domain/day-notes/DayNotesContext';

class GoalTiming {
  static readonly MS = 1600;
  /** The part of it spent drawing the goal across. */
  static readonly DRAW = [0.35, 0.65];
}

export type DayBar = {
  label: string;
  value: number;
  state: DayState;
  /** That bar's goal, which may differ from its neighbours' (eased after unwell days). */
  goal?: number;
  /** Daily bars only: the day, so a day with a note gets a dot under its bar. */
  day?: string;
  /** Weekly bars only: the days the bar covers. */
  week?: DaySpan;
};

/** The goal line is named in the legend so its label never covers a bar. */
export function StepBars({
  days,
  height = 76,
  goal,
  showLegend = true,
  showLabels = true,
  formatValue,
}: {
  days: DayBar[];
  height?: number;
  /** Goal for bars with none of their own: a dashed reference line, named in the legend. */
  goal?: number;
  showLegend?: boolean;
  showLabels?: boolean;
  formatValue?: (bar: DayBar) => string;
}) {
  const { colors } = useTheme();
  const dayStyle = DayStateLook.style(colors);
  const cs = useCs();
  const { noted } = useDayNotes();
  // Keyed on the span, so a new range grows in but a step count ticking up doesn't.
  const span = `${days.length} ${barDate(days[0] ?? {}) ?? ''}`;
  const grown = useEntrance(span);
  // Runs alongside, longer: the goal draws as the bars settle, then the met ones glint.
  const marked = useEntrance(span, GoalTiming.MS);
  const still = useReduceMotion();
  const drawn = {
    transformOrigin: 'left',
    transform: [
      {
        scaleX: marked.interpolate({
          inputRange: GoalTiming.DRAW,
          outputRange: [0.001, 1],
          extrapolate: 'clamp',
        }),
      },
    ],
  };
  const dates = days.map((d) => barDate(d) ?? '');
  const { selected, toggle } = useChartSelection(dates);
  const describe = (d: DayBar, i: number) =>
    formatValue ? `${dates[i]} · ${formatValue(d)}` : dates[i];
  const isNoted = (d: DayBar) => d.day !== undefined && noted.has(d.day);
  const anyNoted = days.some(isNoted);
  // One line when every bar has the same goal; a tick on each bar when they differ.
  const goals = days.map((d) => d.goal ?? goal ?? 0);
  const known = goals.filter((g) => g > 0);
  const varied = new Set(known).size > 1;
  const max = Math.max(...days.map((d) => d.value), ...known, 1);
  const pct = (g: number) => Math.min((g / max) * 100, 100);
  const goalPct = known.length && !varied ? pct(known[0]) : null;
  const hasGoal = known.length > 0;
  // Many thin bars (a month, half a year) sit closer together.
  const gap = days.length > 14 ? 2 : 5;
  const edges =
    !showLabels && dates.length > 1 && dates[0] && dates[dates.length - 1]
      ? { from: dates[0], to: dates[dates.length - 1] }
      : null;
  const extraKeys = (
    <>
      {hasGoal ? <GoalKey /> : null}
      {anyNoted ? (
        <LegendDot color={colors.driftwood} label={t('trends.legend.note')} />
      ) : null}
    </>
  );
  return (
    <View>
      <View style={[cs.bars, { height, gap }]}>
        {goalPct !== null ? (
          <Animated.View
            testID='goal-line'
            style={[cs.goalLine, { bottom: `${goalPct}%` }, drawn]}
          />
        ) : null}
        {days.map((d, i) => {
          const tick = (n: number) =>
            varied && goals[n] > 0 ? (
              <Animated.View
                testID='goal-tick'
                style={[cs.goalTick, { bottom: `${pct(goals[n])}%` }, drawn]}
              />
            ) : null;
          const h = Math.max((d.value / max) * 100, 4);
          const bar = (
            <Animated.View
              style={[
                cs.bar,
                dayStyle[d.state],
                { height: `${h}%` },
                selected !== null && selected !== i ? cs.dimmed : null,
                {
                  transformOrigin: 'bottom',
                  transform: [{ scaleY: popIn(grown, i, days.length) }],
                },
              ]}
            />
          );
          // Every chart here is of something done (steps, water, movement), never of
          // calories or weight, so meeting the goal is safe to celebrate. The state and the
          // height must agree: movement bars include walks, and a goal day of movement can
          // have few steps.
          const met =
            d.state === DayState.Goal && goals[i] > 0 && d.value >= goals[i];
          const glint =
            !still && met ? (
              <GoalGlint
                t={marked}
                at={h}
                index={i}
                count={days.length}
                small={days.length > 14}
              />
            ) : null;
          return dates[i] ? (
            <Pressable
              key={i}
              style={cs.barCol}
              onPress={() => toggle(i)}
              // Month bars are thin: reach above and below them, not into the next bar.
              hitSlop={{ top: space.sm, bottom: space.sm }}
              accessibilityRole='button'
              accessibilityLabel={describe(d, i)}
              accessibilityState={{ selected: selected === i }}
            >
              {bar}
              {tick(i)}
              {glint}
            </Pressable>
          ) : (
            <View key={i} style={cs.barCol}>
              {bar}
              {tick(i)}
              {glint}
            </View>
          );
        })}
        {selected !== null ? (
          <ChartTip
            text={describe(days[selected], selected)}
            at={(selected + 0.5) / days.length}
          />
        ) : null}
      </View>
      {/* Under the bars rather than on them, so a tall bar never hides its dot. */}
      {anyNoted ? (
        <View style={[cs.noteRow, { gap }]}>
          {days.map((d, i) => (
            <View key={i} style={cs.noteCol}>
              {isNoted(d) ? <View style={cs.noteDot} /> : null}
            </View>
          ))}
        </View>
      ) : null}
      {showLabels && (
        <View style={[cs.labelRow, { gap }]}>
          {days.map((d, i) => (
            <Text key={i} style={cs.barLabel} numberOfLines={1}>
              {d.label}
            </Text>
          ))}
        </View>
      )}
      {!showLabels && edges && (
        <View style={cs.edgeRow}>
          <Text style={cs.edgeLabel}>{edges.from}</Text>
          <Text style={cs.edgeLabel}>{edges.to}</Text>
        </View>
      )}
      {showLegend && (
        <DayStateLegend
          frozen={days.some((d) => d.state === DayState.Frozen)}
          unwell={days.some((d) => d.state === DayState.Unwell)}
          style={cs.legend}
        >
          {extraKeys}
        </DayStateLegend>
      )}
      {!showLegend && (hasGoal || anyNoted) && (
        <View style={[cs.legendRow, cs.legend]}>{extraKeys}</View>
      )}
    </View>
  );
}

const useCs = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    bars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginTop: space.md,
      position: 'relative',
    },
    goalLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderTopWidth: 1.5,
      borderTopColor: colors.dove,
      borderStyle: 'dashed',
    },
    goalTick: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderTopWidth: 1.5,
      borderTopColor: colors.dove,
    },
    goalKey: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    goalKeyLine: {
      width: 12,
      borderTopWidth: 1.5,
      borderTopColor: colors.dove,
      borderStyle: 'dashed',
    },
    goalKeyText: typography.small,
    // The bars have their own fixed-height area; the labels sit below it, so the
    // tallest bar can never grow up into the text above the chart.
    barCol: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
      height: '100%',
    },
    bar: { width: '100%', borderTopLeftRadius: 3, borderTopRightRadius: 3 },
    // The other bars step back while one is picked, so it's clear which one the label names.
    dimmed: { opacity: 0.4 },
    noteRow: { flexDirection: 'row', marginTop: 3, height: 5 },
    noteCol: { flex: 1, alignItems: 'center' },
    noteDot: {
      width: 5,
      height: 5,
      borderRadius: 2.5,
      backgroundColor: colors.driftwood,
    },
    labelRow: { flexDirection: 'row', marginTop: space.xs },
    barLabel: { ...typography.tick, flex: 1, textAlign: 'center' },
    edgeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: space.xs,
    },
    edgeLabel: typography.tick,
    legend: { marginTop: space.sm },
    legendRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: 14,
    },
  }),
);

function GoalKey() {
  const cs = useCs();
  return (
    <View style={cs.goalKey}>
      <View style={cs.goalKeyLine} />
      <Text style={cs.goalKeyText}>{t('trends.legend.goal')}</Text>
    </View>
  );
}
