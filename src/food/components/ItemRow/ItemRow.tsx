import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import type { FoodEntry } from '@/domain/food/models/foodEntry';
import { TierDot } from '@shared/components/TierDot/TierDot';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { servingsText } from '@/domain/food/models/servings';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Item = Pick<
  FoodEntry,
  'name' | 'servings' | 'servingLabel' | 'calories' | 'tier'
>;

/** `onPress` makes the whole row tappable. */
export default function ItemRow({
  item,
  onPress,
}: {
  item: Item;
  onPress?: () => void;
}) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const { showTiers, showTierNumber, showCalories } = useFoodDisplay();
  const row = (
    <View style={s.row}>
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
          {servingsText(item.servings, item.servingLabel)}
        </Text>
      </View>
      {showCalories ? (
        <Text style={s.cals}>
          {formatNumber(Math.round(item.calories * item.servings))}
        </Text>
      ) : null}
    </View>
  );
  return onPress ? (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.doveTint }}
      accessibilityRole='button'
      accessibilityLabel={t('food.itemRow.add', { name: item.name })}
    >
      {row}
    </Pressable>
  ) : (
    row
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    name: typography.rowTitle,
    sub: { ...typography.small, marginTop: 1 },
    cals: typography.caption,
  }),
);
