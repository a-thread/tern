import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  type PanResponderInstance,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { t } from '@shared/i18n/i18n';
import {
  MoodMetric,
  MoodScale,
  scoreWord,
} from '@/domain/mood/models/moodEntry';
import { scoreColor, scoreTint, smile } from '../../utils/scoreColor';
import MoodFace from './components/MoodFace/MoodFace';
import { ScoreRuler } from '../../models/scoreRuler';

/** The face, the big number and the ruler that is dragged to change it. */
export function ScoreHero({
  metric,
  label,
  value,
  panHandlers,
}: {
  metric: MoodMetric;
  label: string;
  value: number;
  panHandlers: PanResponderInstance['panHandlers'];
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const color = scoreColor(metric, value, colors);

  // The number gives a small bounce each time the score changes (or the metric switches).
  const pop = useRef(new Animated.Value(1)).current;
  const still = useReduceMotion();
  useEffect(() => {
    if (still) return;
    pop.setValue(0.82);
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      tension: 160,
      useNativeDriver: true,
    }).start();
  }, [value, metric, pop, still]);

  // Ticks swell toward the centre and take the colour of the score they stand for; ticks
  // beyond the ends of the scale are left blank.
  const ticks = useMemo(() => {
    const list: { v: number; d: number; visible: boolean }[] = [];
    for (
      let d = -ScoreRuler.TICKS_EACH_SIDE;
      d <= ScoreRuler.TICKS_EACH_SIDE;
      d++
    ) {
      const v = value + d;
      list.push({ v, d, visible: v >= MoodScale.MIN && v <= MoodScale.MAX });
    }
    return list;
  }, [value]);

  return (
    <LinearGradient
      colors={[scoreTint(metric, value, colors), colors.card]}
      style={s.hero}
    >
      <MoodFace smile={smile(metric, value)} color={color} />
      <Animated.View style={[s.display, { transform: [{ scale: pop }] }]}>
        <Text
          style={[s.val, { color }]}
          accessibilityLabel={t('checkIn.checkIn.outOf', {
            label,
            score: value,
            max: MoodScale.MAX,
          })}
        >
          {value}
        </Text>
        <Text style={s.unit}>{`/ ${MoodScale.MAX}`}</Text>
      </Animated.View>
      <Text style={[s.word, { color }]}>{scoreWord(metric, value)}</Text>

      <View style={s.ruler} {...panHandlers}>
        <View style={s.rulerTrack}>
          {ticks.map((tick) => {
            const near = Math.exp(-(tick.d * tick.d) / 10); // 1 in the middle, fading outward
            return (
              <View key={tick.d} style={s.tickCol}>
                <View
                  style={[
                    s.tick,
                    {
                      height: 12 + 34 * near,
                      width: tick.d === 0 ? 6 : 3,
                      opacity: tick.visible ? 0.25 + 0.75 * near : 0,
                      backgroundColor: scoreColor(
                        metric,
                        tick.visible ? tick.v : value,
                        colors,
                      ),
                    },
                  ]}
                />
                {tick.visible ? (
                  <Text
                    style={[
                      s.tickLabel,
                      tick.d === 0 && { color, fontFamily: font.semibold },
                    ]}
                  >
                    {tick.v}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </View>
      </View>
    </LinearGradient>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    hero: {
      alignItems: 'center',
      borderRadius: radius.lg,
      paddingTop: space.lg,
      paddingBottom: space.sm,
      overflow: 'hidden',
    },
    display: {
      alignItems: 'baseline',
      flexDirection: 'row',
      justifyContent: 'center',
      marginTop: space.sm,
    },
    val: {
      minWidth: 60,
      textAlign: 'center',
      fontFamily: font.displayMedium,
      fontSize: 52,
      lineHeight: 58,
    },
    unit: {
      fontFamily: font.body,
      fontSize: 15,
      color: colors.ink2,
      marginLeft: 5,
    },
    word: { fontFamily: font.semibold, fontSize: 14, marginBottom: space.sm },
    ruler: {
      height: ScoreRuler.HEIGHT,
      width: '100%',
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    rulerTrack: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      height: ScoreRuler.HEIGHT - 6,
      width: ScoreRuler.TICK_W * (ScoreRuler.TICKS_EACH_SIDE * 2 + 1),
      alignSelf: 'center',
    },
    tickCol: { width: ScoreRuler.TICK_W, alignItems: 'center' },
    tick: { borderRadius: 3 },
    tickLabel: { ...typography.tick, position: 'absolute', top: 40 },
  }),
);
