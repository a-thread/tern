import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { formatLongDate } from '@shared/utils/date';
import { dayRange } from './utils/dayRange';
import { t } from '@shared/i18n/i18n';

/** Moves the same viewed day as Today's week strip. */
export function DaySwitcher() {
  const s = useStyles();
  const { day, today, setDay } = useViewedDay();
  const { prev, next } = dayRange(day, today);

  return (
    <View style={s.row}>
      <Arrow
        name='chevron-left'
        label={t('food.daySwitcher.previousDay')}
        onPress={prev ? () => setDay(prev) : undefined}
      />
      <Text style={s.date}>{formatLongDate(day)}</Text>
      <Arrow
        name='chevron-right'
        label={t('food.daySwitcher.nextDay')}
        onPress={next ? () => setDay(next) : undefined}
      />
    </View>
  );
}

function Arrow({
  name,
  label,
  onPress,
}: {
  name: 'chevron-left' | 'chevron-right';
  label: string;
  /** Left out at the end of the range: the arrow stays, dimmed, so the date doesn't shift. */
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={10}
      accessibilityRole='button'
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
    >
      <Icon name={name} size={18} color={onPress ? colors.ink2 : colors.dove} />
    </Pressable>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    date: typography.meta,
  }),
);
