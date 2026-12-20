import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon, type IconName } from '@shared/components/ui';
import {
  BurstLooks,
  type BurstLook,
} from '@shared/components/PickBurst/models/burstLook';
import { PopOnPick } from './components/PopOnPick/PopOnPick';

/** One question: a choice per word (scored from 1), each with its word, one picked at a time. Check-ins, sleep. */
export function ScoreChoice({
  words,
  label,
  value,
  onChange,
  color,
  tint,
  icons,
  compact = false,
  lively = false,
  burst = BurstLooks.STARS,
}: {
  /** The word for each score, lowest first. */
  words: readonly string[];
  /** The question, for screen readers ("Fullness"). */
  label: string;
  value: number | null;
  onChange: (score: number) => void;
  color: string;
  tint: string;
  /** An icon per score, shown in place of the number (digestion's weather). */
  icons?: readonly IconName[];
  /** Numbers only, smaller: for a quick rating inside a list row. The words stay for screen readers. */
  compact?: boolean;
  /** The picked choice springs, with a light tap. */
  lively?: boolean;
  /** What the pick throws when `lively`. */
  burst?: BurstLook;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const pick = (n: number) => {
    if (lively && n !== value) Haptics.selectionAsync();
    onChange(n);
  };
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
            onPress={() => pick(n)}
            style={[s.press, on && s.raised]}
            hitSlop={compact ? 4 : undefined}
            accessibilityRole='radio'
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${label}: ${word}`}
          >
            <PopOnPick
              picked={on}
              enabled={lively}
              color={color}
              look={burst}
              flat={compact}
              style={[
                s.choice,
                compact && s.compact,
                { backgroundColor: on ? color : tint },
              ]}
            >
              {icons ? (
                <View style={s.icon}>
                  <Icon
                    name={icons[i]}
                    size={24}
                    color={on ? colors.card : color}
                  />
                </View>
              ) : (
                <Text style={[s.num, { color: on ? colors.card : color }]}>
                  {n}
                </Text>
              )}
              {compact ? null : (
                <Text
                  style={[s.word, on && { color: colors.card }]}
                  numberOfLines={2}
                >
                  {word}
                </Text>
              )}
            </PopOnPick>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: 6 },
    press: { flex: 1 },
    // Above its neighbours, so the sparkles aren't drawn over.
    raised: { zIndex: 1 },
    // Fills the row's height, so tiles match when one word wraps.
    choice: {
      flexGrow: 1,
      alignItems: 'center',
      borderRadius: radius.md,
      paddingVertical: space.sm + 2,
      paddingHorizontal: 2,
    },
    compact: { paddingVertical: 4 },
    num: { fontFamily: font.displayMedium, fontSize: 20 },
    // The height of a number, so rows with icons line up with rows without.
    icon: { height: 26, justifyContent: 'center' },
    word: { ...typography.small, textAlign: 'center', marginTop: 2 },
  }),
);
