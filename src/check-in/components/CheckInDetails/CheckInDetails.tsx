import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { dayWord } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { useMood } from '@/domain/mood/MoodContext';
import { MoodMetric, scoreWord } from '@/domain/mood/models/moodEntry';
import { scoreColor } from '../../utils/scoreColor';

/** The day, both scores as they stand, and a way to remove a saved check-in. */
export function CheckInDetails({
  scores,
  stressSet,
  onRemove,
}: {
  scores: Record<MoodMetric, number>;
  stressSet: boolean;
  onRemove: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { day, today } = useViewedDay();
  const { onDay: todays } = useMood();
  const dayLabel = dayWord(day, today);
  return (
    <>
      <GroupLabel>{t('checkIn.checkIn.details')}</GroupLabel>
      <Group>
        <View style={s.row}>
          <Text style={s.rowTitle}>{t('checkIn.checkIn.date')}</Text>
          <Text style={s.rowSub}>{dayLabel}</Text>
        </View>
        <View style={s.row}>
          <Text style={s.rowTitle}>{t('checkIn.checkIn.mood')}</Text>
          <Text
            style={[
              s.rowSub,
              { color: scoreColor(MoodMetric.Mood, scores.mood, colors) },
            ]}
          >
            {`${scores.mood} · ${scoreWord(MoodMetric.Mood, scores.mood)}`}
          </Text>
        </View>
        <View style={s.row}>
          <Text style={s.rowTitle}>{t('checkIn.checkIn.stress')}</Text>
          {stressSet ? (
            <Text
              style={[
                s.rowSub,
                { color: scoreColor(MoodMetric.Stress, scores.stress, colors) },
              ]}
            >
              {`${scores.stress} · ${scoreWord(MoodMetric.Stress, scores.stress)}`}
            </Text>
          ) : (
            <Text style={s.rowSub}>{t('checkIn.checkIn.notSet2')}</Text>
          )}
        </View>
        {todays ? (
          <Pressable
            style={s.row}
            onPress={onRemove}
            accessibilityRole='button'
          >
            <Text style={[s.rowTitle, s.danger]}>
              {t('checkIn.checkIn.removeSCheckIn', {
                dayLabel: dayLabel.toLowerCase(),
              })}
            </Text>
          </Pressable>
        ) : null}
      </Group>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 13,
      paddingVertical: 12,
    },
    rowTitle: typography.rowTitle,
    rowSub: { fontFamily: font.body, fontSize: 12, color: colors.ink2 },
    danger: { color: colors.danger },
  }),
);
