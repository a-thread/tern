import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { MoodMetric, MoodScale } from '@/domain/mood/models/moodEntry';
import { scoreColor } from '../../utils/scoreColor';

const PIPS = Array.from(
  { length: MoodScale.MAX - MoodScale.MIN + 1 },
  (_, i) => MoodScale.MIN + i,
);

/** The whole scale as segments: tap one to jump to it. */
export function ScorePips({
  metric,
  label,
  value,
  onSet,
}: {
  metric: MoodMetric;
  label: string;
  value: number;
  onSet: (score: number) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View
      style={s.pips}
      accessibilityLabel={t('checkIn.checkIn.scaleTapASegment', { label })}
    >
      {PIPS.map((n) => (
        <Pressable
          key={n}
          onPress={() => onSet(n)}
          hitSlop={{ top: 12, bottom: 12 }}
          style={[
            s.pip,
            {
              backgroundColor:
                n <= value ? scoreColor(metric, n, colors) : colors.doveTint,
            },
            n === value && s.pipCurrent,
          ]}
          accessibilityRole='button'
          accessibilityLabel={t('checkIn.checkIn.setTo', {
            label: label.toLowerCase(),
            score: n,
          })}
        />
      ))}
    </View>
  );
}

const useStyles = themedStyles(() =>
  StyleSheet.create({
    pips: { flexDirection: 'row', gap: 5, marginTop: space.md },
    pip: { flex: 1, height: 12, borderRadius: 6 },
    pipCurrent: { transform: [{ scaleY: 1.5 }] },
  }),
);
