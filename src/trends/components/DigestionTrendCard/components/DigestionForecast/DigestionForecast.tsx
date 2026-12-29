import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useChartSelection } from '@shared/hooks/useChartSelection';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { ChartTip } from '@shared/components/ChartTip/ChartTip';
import { Icon } from '@shared/components/ui';
import { digestionIcon } from '@shared/models/digestionIcons';
import { addDays, weekdayLetter } from '@shared/utils/date';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';
import { DigestionScale } from '@/domain/digestion/models/digestionEntry';
import { barDate } from '@/trends/models/barDate';
import { TrendRange } from '@/trends/models/trendRange';
import type { DigestionSlot } from '../../models/digestionSlots';

class ForecastBars {
  static readonly HEIGHT = 76;
  static readonly ICON = 20;
  /** Bar fill by rating 1 to 5, as the sleep bars shade theirs. */
  static readonly SHADES = [0.2, 0.4, 0.6, 0.8, 1];
  /** How long the whole row takes to rise, however many places it has. */
  static readonly RISE_MS = 400;
}

/**
 * A week as a forecast, each day's weather higher the better it went; longer ranges as bars.
 * Key it by range, so changing range lets it rise again.
 */
export function DigestionForecast({
  slots,
  range,
}: {
  slots: DigestionSlot[];
  range: TrendRange;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const rises = useRef(slots.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    if (still) {
      rises.forEach((v) => v.setValue(1));
      return;
    }
    const run = Animated.stagger(
      ForecastBars.RISE_MS / rises.length,
      rises.map((v) =>
        Animated.timing(v, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ),
    );
    run.start();
    return () => run.stop();
  }, [rises, still]);

  const week = range === TrendRange.Week;
  const dates = slots.map(
    ({ key }) =>
      barDate(
        range === TrendRange.SixMonths
          ? { week: { from: key, to: addDays(key, 6) } }
          : { day: key },
      ) ?? '',
  );
  const { selected, toggle } = useChartSelection(dates);
  const describe = (i: number) => {
    const { rating } = slots[i];
    return `${dates[i]} · ${
      rating === null
        ? t('trends.digestion.nothing')
        : t('trends.digestion.point', {
            rating: formatDecimal(rating.toFixed(1)),
          })
    }`;
  };

  return (
    <View>
      <View style={[s.row, { gap: slots.length > 14 ? 2 : 5 }]}>
        {slots.map(({ key, rating }, i) => (
          <Pressable
            key={key}
            style={s.column}
            onPress={() => toggle(i)}
            hitSlop={{ top: space.sm, bottom: space.sm }}
            accessibilityRole='button'
            accessibilityLabel={describe(i)}
            accessibilityState={{ selected: selected === i }}
          >
            <Animated.View
              style={[
                s.fillColumn,
                {
                  opacity: rises[i],
                  transform: [
                    {
                      translateY: rises[i].interpolate({
                        inputRange: [0, 1],
                        outputRange: [10, 0],
                      }),
                    },
                  ],
                },
                selected !== null && selected !== i ? s.dimmed : null,
              ]}
            >
              {rating === null && <View style={s.empty} />}
              {rating !== null && week && (
                <View
                  style={[
                    s.weather,
                    {
                      bottom:
                        ((rating - 1) / (DigestionScale.RATINGS.length - 1)) *
                        (ForecastBars.HEIGHT - ForecastBars.ICON),
                    },
                  ]}
                >
                  <Icon
                    name={digestionIcon(rating)}
                    size={ForecastBars.ICON}
                    color={colors.glacierDeep}
                  />
                </View>
              )}
              {rating !== null && !week && (
                <View
                  style={[
                    s.bar,
                    {
                      height:
                        (rating / DigestionScale.RATINGS.length) *
                        ForecastBars.HEIGHT,
                    },
                  ]}
                >
                  <View
                    style={[
                      s.fill,
                      { opacity: ForecastBars.SHADES[Math.round(rating) - 1] },
                    ]}
                  />
                </View>
              )}
            </Animated.View>
          </Pressable>
        ))}
        {selected !== null ? (
          <ChartTip
            text={describe(selected)}
            at={(selected + 0.5) / slots.length}
          />
        ) : null}
      </View>
      {week ? (
        <View style={[s.letters, { gap: 5 }]}>
          {slots.map(({ key }) => (
            <Text key={key} style={s.letter}>
              {weekdayLetter(key)}
            </Text>
          ))}
        </View>
      ) : (
        <View style={s.edges}>
          <Text style={s.edge}>{dates[0]}</Text>
          <Text style={s.edge}>{dates[dates.length - 1]}</Text>
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      height: ForecastBars.HEIGHT,
      marginTop: space.md,
    },
    column: { flex: 1, height: '100%' },
    fillColumn: { flex: 1 },
    weather: {
      position: 'absolute',
      left: 0,
      right: 0,
      alignItems: 'center',
    },
    bar: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      borderTopLeftRadius: 3,
      borderTopRightRadius: 3,
      borderWidth: 1,
      borderColor: colors.glacierDeep,
      overflow: 'hidden',
    },
    fill: {
      position: 'absolute',
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: colors.glacierDeep,
    },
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
    letters: { flexDirection: 'row', marginTop: space.xs },
    letter: { ...typography.tick, flex: 1, textAlign: 'center' },
    edges: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: space.xs,
    },
    edge: typography.tick,
  }),
);
