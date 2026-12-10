import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
/** One question of a check-in: a choice per word (scored from 1), each with its word, one picked at a time. */
export function ScoreChoice({
  words,
  label,
  value,
  onChange,
  color,
  tint,
}: {
  /** The word for each score, lowest first. */
  words: readonly string[];
  /** The question, for screen readers ("Fullness"). */
  label: string;
  value: number | null;
  onChange: (score: number) => void;
  color: string;
  tint: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View
      style={s.row}
      accessibilityRole='radiogroup'
      accessibilityLabel={label}
    >
      {words.map((word, i) => {
        const n = i + 1;
        const on = value === n;
        return (
          <Pressable
            key={n}
            onPress={() => onChange(n)}
            style={[s.choice, { backgroundColor: on ? color : tint }]}
            accessibilityRole='radio'
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${label}: ${word}`}
          >
            <Text style={[s.num, { color: on ? colors.card : color }]}>
              {n}
            </Text>
            <Text
              style={[s.word, on && { color: colors.card }]}
              numberOfLines={2}
            >
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: 6 },
    choice: {
      flex: 1,
      alignItems: 'center',
      borderRadius: radius.md,
      paddingVertical: space.sm + 2,
      paddingHorizontal: 2,
    },
    num: { fontFamily: font.displayMedium, fontSize: 20 },
    word: { ...typography.small, textAlign: 'center', marginTop: 2 },
  }),
);
