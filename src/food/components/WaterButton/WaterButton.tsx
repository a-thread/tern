import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useWater } from '@/domain/water/WaterContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { t } from '@shared/i18n/i18n';

/** The day's water beside the settings gear; tapping it opens the water sheet. */
export function WaterButton({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const s = useStyles();
  const { totalOz, goalOz, reached } = useWater();
  const { formatVolume } = useUnits();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={s.chip}
      accessibilityRole='button'
      accessibilityLabel={t('food.waterButton.label', {
        volume: formatVolume(totalOz),
        goal: formatVolume(goalOz),
      })}
    >
      <Icon
        name={reached ? 'water' : 'water-outline'}
        size={15}
        color={colors.water}
      />
      <Text style={s.amount}>{formatVolume(totalOz)}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.waterTint,
      borderRadius: radius.md,
      paddingHorizontal: 9,
      paddingVertical: 5,
    },
    amount: { fontFamily: font.semibold, fontSize: 12, color: colors.water },
  }),
);
