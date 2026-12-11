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
import { TrendCard, TrendFigure } from '../TrendCard';
import { TrendRange, TrendRanges } from '../../models/trendRange';
import { sleepBars } from '../../models/sleepBars';

const HEIGHT = 120;

/** When each night started and ended, so how regular bedtimes are shows; rated nights drawn darker. */
export function SleepTrendCard({ range }: { range: TrendRange }) {
  const { colors } = useTheme();
  const s = useStyles();
  const today = useDayKey();
  const navigation = useRootNavigation();
  const { nights } = useSleep();
  const { bars, length, averageMinutes, usualBed, count } = sleepBars(
    nights,
    range,
    today,
  );
  const y = (minutes: number) => (minutes / length) * HEIGHT;
  const bedClock =
    usualBed === null
      ? null
      : clockTime(Math.round(18 * 60 + usualBed) % (24 * 60));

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
            sub={t('trends.sleep.usually', {
              time: bedClock ?? '',
              count,
              range: TrendRanges.inWords(range),
            })}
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
              <Text style={s.tick}>{clockTime(18 * 60)}</Text>
              <Text style={s.tick}>
                {clockTime((18 * 60 + length) % (24 * 60))}
              </Text>
            </View>
            <View style={s.bars}>
              {bars.map((b) => (
                <View key={b.key} style={s.column}>
                  <View
                    style={[
                      s.bar,
                      {
                        top: y(b.bed),
                        height: Math.max(2, y(b.wake) - y(b.bed)),
                        backgroundColor: b.rated
                          ? colors.night
                          : colors.nightTint,
                        borderColor: colors.night,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>
          </View>
          <Text style={s.legend}>{t('trends.sleep.darker')}</Text>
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
    bars: { flex: 1, flexDirection: 'row', gap: 2 },
    column: { flex: 1, height: HEIGHT },
    bar: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderRadius: radius.sm,
      borderWidth: 1,
    },
    legend: { ...typography.caption, marginTop: space.sm },
    log: { alignSelf: 'flex-start', marginTop: space.sm },
    logText: { ...typography.rowTitle, color: colors.coral },
  }),
);
