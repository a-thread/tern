import React from 'react';
import { Animated, View, Text, StyleSheet, Pressable } from 'react-native';
import { useEntrance } from '@shared/hooks/useEntrance';
import { popIn } from '@shared/utils/popIn';
import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { DayState } from '@shared/models/dayState';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { formatShortDate } from '@shared/utils/date';
import { ChartTip } from '@shared/components/ChartTip/ChartTip';
import { DayStateLook } from '../../utils/dayStateStyle';
import { GridLayout, gridShape, type WeekRow } from './models/weekRows';

type Day = { day: string; state: DayState };

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Lined up by weekday so weekly patterns show; layout from `gridShape`. */
export function ConsistencyGrid({ days }: { days: readonly Day[] }) {
  const { colors } = useTheme();
  const dayStyle = DayStateLook.style(colors);
  const cs = useCs();
  const { selected, toggle } = useChartSelection(days.map((d) => d.day));
  const describe = (d: Day) =>
    `${formatShortDate(d.day)} · ${t(`trends.tappedDay.${d.state}`)}`;
  const { layout, letters, rows } = gridShape(days);
  const calendar = layout === GridLayout.Calendar;
  // The squares ripple in from the top left corner.
  const ripple = useEntrance(`${days.length} ${days[0]?.day}`, 900);
  const diagonals = rows.length + (rows[0]?.length ?? 0) - 1;
  // Where the tapped day sits, so its label can hang over it.
  const pickedRow =
    selected === null ? -1 : rows.findIndex((r) => r.includes(selected));

  const cell = (slot: number | null, key: number, r: number) => {
    const shape = [cs.cell, calendar ? cs.calendarCell : cs.stripCell];
    if (slot === null) return <View key={key} style={shape} />;
    const d = days[slot];
    return (
      <AnimatedPressable
        key={key}
        onPress={() => toggle(slot)}
        // Half the gap on each side, so neighbouring squares never share a touch.
        hitSlop={calendar ? 2 : 1}
        accessibilityRole='button'
        accessibilityLabel={describe(d)}
        accessibilityState={{ selected: selected === slot }}
        style={[
          shape,
          dayStyle[d.state],
          selected === slot ? cs.picked : null,
          { transform: [{ scale: popIn(ripple, r + key, diagonals) }] },
        ]}
      />
    );
  };
  const gap = calendar ? cs.calendarGap : cs.stripGap;
  const row = (slots: WeekRow, r: number, label?: string) => (
    <View key={r} style={[cs.row, gap]}>
      {label !== undefined ? (
        <Text style={cs.rowLabel} importantForAccessibility='no'>
          {label}
        </Text>
      ) : null}
      {/* The squares on their own, so the label lines up over its column. Later rows draw
          over earlier ones, so the label sits on top of the row above. */}
      <View style={cs.cellsBox}>
        {/* The label stays out of the squares' own row: the gap would count it as one more
            square and the row's squares would come out narrower than the others. */}
        <View style={[cs.cells, gap]}>
          {slots.map((slot, i) => cell(slot, i, r))}
        </View>
        {r === pickedRow && selected !== null ? (
          <ChartTip
            text={describe(days[selected])}
            at={(slots.indexOf(selected) + 0.5) / slots.length}
            above
          />
        ) : null}
      </View>
    </View>
  );

  return (
    <>
      {calendar ? (
        <View style={[cs.calendar, cs.calendarGap]}>
          <View
            style={[cs.row, cs.calendarGap]}
            importantForAccessibility='no-hide-descendants'
            accessibilityElementsHidden
          >
            {letters.map((l, i) => (
              <Text key={i} style={cs.headLetter}>
                {l}
              </Text>
            ))}
          </View>
          {rows.map((w, i) => row(w, i))}
        </View>
      ) : (
        <View style={[cs.strip, cs.stripGap]}>
          {rows.map((r, i) => row(r, i, letters[i]))}
        </View>
      )}
    </>
  );
}

const useCs = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    // Seven columns across the whole card. The days are wider than tall, so a month stays a
    // glance (five or six short rows) rather than a tall block of big squares.
    calendar: { marginTop: space.sm },
    strip: { marginTop: space.sm },
    calendarGap: { gap: space.xs },
    stripGap: { gap: 2 },
    row: { flexDirection: 'row', alignItems: 'center' },
    cellsBox: { flex: 1 },
    cells: { flexDirection: 'row' },
    cell: { flex: 1 },
    calendarCell: { height: 26, borderRadius: 5 },
    // Six months is 26 columns: squares as wide as the card allows.
    stripCell: { aspectRatio: 1, borderRadius: 2 },
    headLetter: { ...typography.tick, flex: 1, textAlign: 'center' },
    rowLabel: { ...typography.tick, width: 10 },
    picked: { borderWidth: 2, borderColor: colors.ink },
  }),
);
