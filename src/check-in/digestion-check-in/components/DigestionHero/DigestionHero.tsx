import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { digestionIcon } from '@shared/models/digestionIcons';
import { ratingWord } from '@/domain/digestion/models/digestionEntry';
import { t } from '@shared/i18n/i18n';

/** The chosen rating, large: its weather and its word. The choices below carry it for screen readers. */
export function DigestionHero({ rating }: { rating: number | null }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View
      style={s.card}
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <Icon
        name={rating === null ? 'weather-partly-cloudy' : digestionIcon(rating)}
        size={64}
        color={rating === null ? colors.dove : colors.glacierDeep}
      />
      <Text style={[s.word, rating === null && s.waiting]}>
        {rating === null ? t('checkIn.digestion.pickOne') : ratingWord(rating)}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.glacierTint,
      borderRadius: radius.lg,
      alignItems: 'center',
      paddingVertical: space.xl,
      marginBottom: space.md,
    },
    word: {
      fontFamily: font.display,
      fontSize: 22,
      color: colors.glacierDeep,
      marginTop: space.sm,
    },
    waiting: { fontFamily: font.body, fontSize: 15, color: colors.ink2 },
  }),
);
