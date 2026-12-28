import React from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { useEased } from '@shared/hooks/useEased';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { sleepRatingWord } from '@/domain/sleep/models/sleepScale';
import { t } from '@shared/i18n/i18n';

class NightSky {
  static readonly MOON = 56;
  /** How far the shadow sits from the moon, by rating: a thin crescent at 1, full at 5. */
  static readonly SHADOW_OFFSET = [10, 20, 30, 42, NightSky.MOON + 4];
  /** Before a rating: almost new. */
  static readonly UNRATED_OFFSET = 6;
  /**
   * Where the stars sit, as percentages of the sky. Fixed, so the sky looks the same each night, and
   * kept to the sides and top so none sits behind the moon or the words.
   */
  static readonly STARS: readonly {
    x: number;
    y: number;
    size: number;
    glow: number;
  }[] = [
    { x: 6, y: 12, size: 2, glow: 0.9 },
    { x: 14, y: 38, size: 1.5, glow: 0.6 },
    { x: 9, y: 70, size: 2.5, glow: 0.8 },
    { x: 21, y: 22, size: 1.5, glow: 0.5 },
    { x: 26, y: 56, size: 2, glow: 0.7 },
    { x: 18, y: 88, size: 1.5, glow: 0.5 },
    { x: 33, y: 8, size: 1.5, glow: 0.6 },
    { x: 67, y: 10, size: 2, glow: 0.8 },
    { x: 74, y: 30, size: 1.5, glow: 0.5 },
    { x: 81, y: 62, size: 2.5, glow: 0.9 },
    { x: 88, y: 18, size: 1.5, glow: 0.7 },
    { x: 93, y: 44, size: 2, glow: 0.6 },
    { x: 78, y: 86, size: 1.5, glow: 0.5 },
    { x: 91, y: 78, size: 2, glow: 0.8 },
  ];
}

/** The night sky: a moon that waxes or wanes to the rating, the night's length and its word. */
export function SleepHero({
  length,
  times,
  rating,
}: {
  /** "7 h 20 m", or null with no times yet. */
  length: string | null;
  /** "11:05 pm to 6:40 am". */
  times: string | null;
  rating: number | null;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const shadowX = useEased(
    rating === null
      ? NightSky.UNRATED_OFFSET
      : NightSky.SHADOW_OFFSET[rating - 1],
    still,
  );
  return (
    <LinearGradient
      colors={[colors.nightSkyTop, colors.nightSkyBottom]}
      style={s.sky}
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      {NightSky.STARS.map((star) => (
        <View
          key={`${star.x}-${star.y}`}
          testID='star'
          style={[
            s.star,
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              opacity: star.glow,
            },
          ]}
        />
      ))}
      <View style={s.moon}>
        <Animated.View
          testID='moon-shadow'
          style={[s.shadow, { transform: [{ translateX: shadowX }] }]}
        />
      </View>
      <Text style={s.length}>{length ?? t('sleep.sleepScreen.noTimes')}</Text>
      {times ? <Text style={s.times}>{times}</Text> : null}
      <Text style={[s.word, rating === null && s.waiting]}>
        {rating === null
          ? t('sleep.sleepScreen.pickOne')
          : sleepRatingWord(rating)}
      </Text>
    </LinearGradient>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    sky: {
      borderRadius: radius.lg,
      alignItems: 'center',
      paddingVertical: space.xl,
      marginBottom: space.md,
      overflow: 'hidden',
    },
    star: { position: 'absolute', backgroundColor: colors.moon },
    moon: {
      width: NightSky.MOON,
      height: NightSky.MOON,
      borderRadius: NightSky.MOON / 2,
      backgroundColor: colors.moon,
      overflow: 'hidden',
      marginBottom: space.md,
    },
    // The sky's own colour where the moon sits, so the unlit part reads as sky.
    shadow: {
      position: 'absolute',
      top: -2,
      left: 0,
      width: NightSky.MOON + 4,
      height: NightSky.MOON + 4,
      borderRadius: (NightSky.MOON + 4) / 2,
      backgroundColor: colors.nightSkyTop,
    },
    length: { fontFamily: font.display, fontSize: 30, color: colors.onDark },
    times: { ...typography.meta, color: colors.onDark, marginTop: 4 },
    word: {
      fontFamily: font.displayMedium,
      fontSize: 18,
      color: colors.moon,
      marginTop: space.sm,
    },
    waiting: { fontFamily: font.body, fontSize: 15, color: colors.onDark },
  }),
);
