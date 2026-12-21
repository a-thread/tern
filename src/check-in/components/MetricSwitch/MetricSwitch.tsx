import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { MoodMetric } from '@/domain/mood/models/moodEntry';
import { CHECK_IN_METRICS } from '../../models/checkInMetrics';
import { scoreColor } from '../../utils/scoreColor';

/** Mood or Stress; Stress shows a dot until it has been looked at. */
export function MetricSwitch({
  active,
  scores,
  stressSet,
  onSelect,
}: {
  active: MoodMetric;
  scores: Record<MoodMetric, number>;
  stressSet: boolean;
  onSelect: (metric: MoodMetric) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.switch}>
      {CHECK_IN_METRICS.map((m) => {
        const on = active === m.id;
        const unset = m.id === MoodMetric.Stress && !stressSet;
        return (
          <Pressable
            key={m.id}
            onPress={() => onSelect(m.id)}
            style={[
              s.item,
              on && { backgroundColor: scoreColor(m.id, scores[m.id], colors) },
            ]}
            accessibilityRole='button'
            accessibilityState={{ selected: on }}
            accessibilityLabel={
              unset ? t('checkIn.checkIn.notSet', { label: m.label }) : m.label
            }
          >
            <Text style={[s.text, on && s.textOn]}>{m.label}</Text>
            {unset ? <View style={s.unsetDot} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    switch: {
      flexDirection: 'row',
      alignSelf: 'center',
      backgroundColor: colors.card,
      borderRadius: radius.md,
      padding: 3,
      marginTop: space.sm,
      marginBottom: space.md,
    },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 22,
      paddingVertical: 7,
      borderRadius: radius.md - 2,
    },
    unsetDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.coralFill,
    },
    text: { fontFamily: font.semibold, fontSize: 13, color: colors.ink2 },
    textOn: { color: colors.card },
  }),
);
