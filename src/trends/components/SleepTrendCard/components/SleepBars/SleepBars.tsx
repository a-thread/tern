import React from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { ChartTip } from '@shared/components/ChartTip/ChartTip';
import { addDays, clockTime } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { useEntrance } from '@shared/hooks/useEntrance';
import { popIn } from '@shared/utils/popIn';
import { SleepScale, sleepRatingWord } from '@/domain/sleep/models/sleepScale';
import { LegendDot } from '@/trends/components/LegendDot/LegendDot';
import { barDate } from '@/trends/models/barDate';
import { SleepChart, type SleepBar } from '../../models/sleepBars';

const HEIGHT = 76;

export function SleepBars({
  slots,
  scale,
  weekly,
}: {
  slots: { key: string; bar: SleepBar | null }[];
  /** Minutes asleep at the top of the chart. */
  scale: number;
  /** Half a year: each slot is a week starting on its key. */
  weekly: boolean;
}) {
  const { colors } = useTheme();
  const grown = useEntrance(`${slots.length} ${slots[0]?.key}`);
  const s = useStyles();
  const dates = slots.map(
    ({ key }) =>
      barDate(
        weekly ? { week: { from: key, to: addDays(key, 6) } } : { day: key },
      ) ?? '',
  );
  const { selected, toggle } = useChartSelection(dates);
  const clockOf = (minutes: number) =>
    clockTime(Math.round(12 * 60 + minutes) % (24 * 60));
  const describe = (i: number) => {
    const bar = slots[i].bar;
    if (!bar) return dates[i];
    const times = {
      date: dates[i],
      from: clockOf(bar.bed),
      to: clockOf(bar.wake),
    };
    return bar.rating === null
      ? t('trends.sleep.tip', times)
      : t('trends.sleep.tipRated', {
          ...times,
          word: sleepRatingWord(bar.rating),
        });
  };
  // Many thin bars (a month, half a year) sit closer together, as on the steps chart.
  const gap = slots.length > 14 ? 2 : 5;

  return (
    <View>
      <View style={[s.bars, { gap }]}>
        {slots.map(({ key, bar }, i) => (
          <Pressable
            key={key}
            style={s.column}
            onPress={() => toggle(i)}
            hitSlop={{ top: space.sm, bottom: space.sm }}
            accessibilityRole='button'
            accessibilityLabel={describe(i)}
            accessibilityState={{ selected: selected === i }}
          >
            {bar ? (
              <Animated.View
                style={[
                  s.bar,
                  {
                    height: Math.max(3, (bar.asleep / scale) * HEIGHT),
                    borderColor: colors.night,
                  },
                  selected !== null && selected !== i ? s.dimmed : null,
                  {
                    transformOrigin: 'bottom',
                    transform: [{ scaleY: popIn(grown, i, slots.length) }],
                  },
                ]}
              >
                {bar.rating === null ? null : (
                  <View
                    style={[
                      s.fill,
                      {
                        backgroundColor: colors.night,
                        opacity: SleepChart.SHADES[bar.rating - 1],
                      },
                    ]}
                  />
                )}
              </Animated.View>
            ) : (
              <View style={s.empty} />
            )}
          </Pressable>
        ))}
        {selected !== null ? (
          <ChartTip
            text={describe(selected)}
            at={(selected + 0.5) / slots.length}
          />
        ) : null}
      </View>
      <View style={s.edgeRow}>
        <Text style={s.edgeLabel}>{dates[0]}</Text>
        <Text style={s.edgeLabel}>{dates[dates.length - 1]}</Text>
      </View>
      <View
        style={s.legend}
        accessible
        accessibilityLabel={t('trends.sleep.keyLabel', {
          low: SleepScale.WORDS[0],
          high: SleepScale.WORDS[SleepScale.WORDS.length - 1],
        })}
      >
        <View style={s.scale}>
          <Text style={s.legendText}>{SleepScale.WORDS[0]}</Text>
          {SleepChart.SHADES.map((shade) => (
            <View key={shade} style={[s.swatch, { borderColor: colors.night }]}>
              <View
                style={[
                  s.fill,
                  { backgroundColor: colors.night, opacity: shade },
                ]}
              />
            </View>
          ))}
          <Text style={s.legendText}>
            {SleepScale.WORDS[SleepScale.WORDS.length - 1]}
          </Text>
        </View>
        <LegendDot
          color={colors.card}
          border={colors.night}
          label={t('trends.sleep.notRated')}
        />
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    bars: {
      flexDirection: 'row',
      height: HEIGHT,
      marginTop: space.md,
      position: 'relative',
    },
    column: { flex: 1, height: '100%' },
    bar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      borderTopLeftRadius: 3,
      borderTopRightRadius: 3,
      borderWidth: 1,
      overflow: 'hidden',
    },
    fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    // A night with nothing recorded, like the steps chart's empty days.
    empty: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: colors.track,
    },
    dimmed: { opacity: 0.4 },
    edgeRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: space.xs,
    },
    edgeLabel: typography.tick,
    legend: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 14,
      marginTop: space.sm,
    },
    scale: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
    swatch: {
      width: 9,
      height: 9,
      borderRadius: 2,
      borderWidth: 1,
      overflow: 'hidden',
    },
    legendText: typography.small,
  }),
);
