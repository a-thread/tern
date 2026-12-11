import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { sleepRatingWord } from '@/domain/sleep/models/sleepNight';
import { t } from '@shared/i18n/i18n';

const MOON = 56;
/** How far the shadow sits from the moon, by rating: a thin crescent at 1, full at 5. */
const SHADOW_OFFSET = [10, 20, 30, 42, MOON + 4];

/** The night sky: a moon that fills as the rating goes up, the night's length and its word. */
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
  const offset = rating === null ? 6 : SHADOW_OFFSET[rating - 1];
  return (
    <LinearGradient
      colors={[colors.nightSkyTop, colors.nightSkyBottom]}
      style={s.sky}
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <View style={s.moon}>
        <View style={[s.shadow, { left: offset }]} />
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
    },
    moon: {
      width: MOON,
      height: MOON,
      borderRadius: MOON / 2,
      backgroundColor: colors.moon,
      overflow: 'hidden',
      marginBottom: space.md,
    },
    // The sky's own colour where the moon sits, so the unlit part reads as sky.
    shadow: {
      position: 'absolute',
      top: -2,
      width: MOON + 4,
      height: MOON + 4,
      borderRadius: (MOON + 4) / 2,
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
