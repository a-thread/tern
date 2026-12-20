import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { MoodMetric } from '@/domain/mood/models/moodEntry';
import { scoreColor, scoreTint } from '../../utils/scoreColor';

/** −1 and +1 buttons, for a precise change without dragging. */
export function ScoreStepper({
  metric,
  label,
  value,
  onStep,
}: {
  metric: MoodMetric;
  label: string;
  value: number;
  onStep: (delta: -1 | 1) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const color = scoreColor(metric, value, colors);
  return (
    <View style={s.row}>
      {([-1, 1] as const).map((d) => (
        <Pressable
          key={d}
          onPress={() => onStep(d)}
          style={[
            s.button,
            { backgroundColor: scoreTint(metric, value, colors) },
          ]}
          accessibilityRole='button'
          accessibilityLabel={
            d > 0
              ? t('checkIn.checkIn.raiseBy1', { label: label.toLowerCase() })
              : t('checkIn.checkIn.lowerBy1', { label: label.toLowerCase() })
          }
        >
          <Text style={[s.text, { color }]}>{d > 0 ? '+1' : '−1'}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = themedStyles(() =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: space.sm,
      marginVertical: space.md,
    },
    button: {
      minWidth: 56,
      alignItems: 'center',
      paddingVertical: 8,
      borderRadius: radius.md,
    },
    text: { fontFamily: font.semibold, fontSize: 13.5 },
  }),
);
