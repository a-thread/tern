import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Chevron } from '@shared/components/ui';
import { TierDot } from '@shared/components/TierDot/TierDot';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import { type FoodEntry } from '@/domain/food/models/foodEntry';
import { servingsText } from '@/domain/food/models/servings';

export function FoodRow({
  item,
  showTiers,
  showTierNumber,
  showCalories,
  onPress,
  onAte,
}: {
  item: FoodEntry;
  showTiers: boolean;
  showTierNumber: boolean;
  showCalories: boolean;
  /** Leave out on a day that can only be looked at. */
  onPress?: () => void;
  /** For planned food that can be marked eaten. */
  onAte?: () => void;
}) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      style={[s.row, item.planned && s.planned]}
      android_ripple={onPress ? { color: colors.doveTint } : undefined}
      onPress={onPress}
      disabled={!onPress}
    >
      {showTiers ? (
        <TierDot
          tier={item.tier}
          color={tierColors[item.tier]}
          showNumber={showTierNumber}
        />
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={s.name}>{item.name}</Text>
        <Text style={s.sub}>
          {item.planned ? t('food.food.planned') : ''}
          {servingsText(item.servings, item.servingLabel)}
          {item.tierOverridden ? t('food.food.custom') : ''}
        </Text>
      </View>
      {onAte ? (
        <Pressable
          onPress={onAte}
          hitSlop={8}
          style={s.ateChip}
          accessibilityRole='button'
          accessibilityLabel={t('food.food.markAte', { name: item.name })}
        >
          <Text style={s.ateText}>{t('food.food.ateThis')}</Text>
        </Pressable>
      ) : null}
      {showCalories ? (
        <Text style={s.cals}>
          {formatNumber(Math.round(item.calories * item.servings))}
        </Text>
      ) : null}
      {onPress ? <Chevron /> : null}
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    // Dimmed, not hidden: a plan is there to follow, it just doesn't count yet.
    planned: { opacity: 0.6 },
    ateChip: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    ateText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    name: typography.rowTitle,
    sub: { ...typography.small, marginTop: 1 },
    cals: typography.caption,
  }),
);
