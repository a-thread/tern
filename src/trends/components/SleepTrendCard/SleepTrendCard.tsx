import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { clockTime } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useSleep } from '@/domain/sleep/SleepContext';
import { sleepLength } from '@/domain/sleep/models/sleepWords';
import { SleepScale } from '@/domain/sleep/models/sleepScale';
import { formatDecimal } from '@shared/i18n/formatNumber';
import { TrendCard, TrendFigure } from '../TrendCard';
import { TrendRange, TrendRanges } from '../../models/trendRange';
import { SleepChart, sleepBars } from '../../models/sleepBars';

const HEIGHT = 120;

/** When each night started and ended, so how regular bedtimes are shows, each shaded by how it was rated. */
export function SleepTrendCard({ range }: { range: TrendRange }) {
  const { colors } = useTheme();
  const s = useStyles();
  const today = useDayKey();
  const navigation = useRootNavigation();
  const { nights } = useSleep();
  const { slots, top, bottom, averageMinutes, usualBed, count, averageRating } =
    sleepBars(nights, range, today);
  const y = (minutes: number) => ((minutes - top) / (bottom - top)) * HEIGHT;
  const clockOf = (minutes: number) =>
    clockTime(Math.round(12 * 60 + minutes) % (24 * 60));
  const bedClock = usualBed === null ? null : clockOf(usualBed);

  return (
    <TrendCard title={t('trends.sleep.title')}>
      {averageMinutes === null ? (
        <Text style={s.sub}>{t('trends.sleep.none')}</Text>
      ) : (
        <>
          <TrendFigure
            value={t('trends.sleep.aNight', {
              length: sleepLength(averageMinutes),
            })}
            sub={
              averageRating === null
                ? t('trends.sleep.usually', {
                    time: bedClock ?? '',
                    count,
                    range: TrendRanges.inWords(range),
                  })
                : t('trends.sleep.usuallyRated', {
                    time: bedClock ?? '',
                    count,
                    range: TrendRanges.inWords(range),
                    rating: formatDecimal(averageRating.toFixed(1)),
                  })
            }
          />
          <View
            style={s.chart}
            accessible
            accessibilityLabel={t('trends.sleep.chart', {
              length: sleepLength(averageMinutes),
              time: bedClock ?? '',
            })}
          >
            <View style={s.axis}>
              <Text style={s.tick}>{clockOf(top)}</Text>
              <Text style={s.tick}>{clockOf(bottom)}</Text>
            </View>
            <View style={s.bars}>
              {slots.map(({ key, bar: b }) => (
                <View key={key} style={s.column}>
                  {b ? (
                    <View
                      style={[
                        s.bar,
                        {
                          top: y(b.bed),
                          height: Math.max(2, y(b.wake) - y(b.bed)),
                          borderColor: colors.night,
                        },
                      ]}
                    >
                      {b.rating === null ? null : (
                        <View
                          style={[
                            s.fill,
                            {
                              backgroundColor: colors.night,
                              opacity: SleepChart.SHADES[b.rating - 1],
                            },
                          ]}
                        />
                      )}
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
          <View
            style={s.key}
            accessible
            accessibilityLabel={t('trends.sleep.keyLabel', {
              low: SleepScale.WORDS[0],
              high: SleepScale.WORDS[SleepScale.WORDS.length - 1],
            })}
          >
            <Text style={s.legend}>{SleepScale.WORDS[0]}</Text>
            {SleepChart.SHADES.map((shade) => (
              <View
                key={shade}
                style={[s.swatch, { borderColor: colors.night }]}
              >
                <View
                  style={[
                    s.fill,
                    { backgroundColor: colors.night, opacity: shade },
                  ]}
                />
              </View>
            ))}
            <Text style={s.legend}>
              {SleepScale.WORDS[SleepScale.WORDS.length - 1]}
            </Text>
            <View
              style={[s.swatch, s.unrated, { borderColor: colors.night }]}
            />
            <Text style={s.legend}>{t('trends.sleep.notRated')}</Text>
          </View>
        </>
      )}
      <Pressable
        onPress={() => navigation.navigate('Sleep', { day: today })}
        hitSlop={8}
        accessibilityRole='button'
        style={s.log}
      >
        <Text style={s.logText}>{t('trends.sleep.logANight')}</Text>
      </Pressable>
    </TrendCard>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    sub: typography.meta,
    chart: { flexDirection: 'row', height: HEIGHT, marginTop: space.md },
    axis: { justifyContent: 'space-between', marginRight: space.sm },
    tick: typography.caption,
    bars: { flex: 1, flexDirection: 'row', gap: 1 },
    column: { flex: 1, height: HEIGHT },
    bar: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderRadius: radius.sm,
      borderWidth: 1,
      overflow: 'hidden',
    },
    fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    key: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: space.xs,
      marginTop: space.sm,
    },
    swatch: {
      width: 12,
      height: 12,
      borderRadius: 3,
      borderWidth: 1,
      overflow: 'hidden',
    },
    unrated: { marginLeft: space.sm },
    legend: typography.caption,
    log: { alignSelf: 'flex-start', marginTop: space.sm },
    logText: { ...typography.rowTitle, color: colors.coral },
  }),
);
