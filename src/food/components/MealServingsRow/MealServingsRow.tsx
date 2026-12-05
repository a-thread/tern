import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Stepper } from '@shared/components/ui';
import {
  cleanServings,
  typedYield,
} from '@/domain/saved-meals/models/savedMeals';
import { t } from '@shared/i18n/i18n';

/** "Makes 8 servings": how many servings a meal makes, steppable or typed. More than 1 makes it a recipe. */
export function MealServingsRow({
  value,
  onChange,
  title = t('food.mealServingsRow.makes'),
  sub = t('food.mealServingsRow.moreThan1Makes'),
}: {
  value: number;
  onChange: (servings: number) => void;
  /** The row's wording, where the default reads too much like another servings row nearby. */
  title?: string;
  sub?: string;
}) {
  const s = useStyles();
  const [typed, setTyped] = useState<string | null>(null);
  const change = (next: number) => {
    setTyped(null);
    onChange(cleanServings(next));
  };
  return (
    <View style={s.card}>
      <View style={s.text}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
      </View>
      <Stepper
        value={typed ?? String(value)}
        onDecrement={() => change(value - 1)}
        onIncrement={() => change(value + 1)}
        decrementLabel={t('food.mealServingsRow.makeFewerServings')}
        incrementLabel={t('food.mealServingsRow.makeMoreServings')}
        onChangeValue={(v) => {
          const text = v.replace(/[^0-9]/g, '');
          setTyped(text);
          const n = typedYield(text);
          if (n !== null) onChange(n);
        }}
        onEndEditing={() => setTyped(null)}
        keyboardType='number-pad'
        valueLabel={t('food.mealServingsRow.servingsThisMealMakes')}
        valueMinWidth={36}
      />
      <Text style={s.title}>
        {value === 1
          ? t('food.mealServingsRow.serving')
          : t('food.mealServingsRow.servings')}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md,
    },
    text: { flex: 1 },
    title: typography.rowTitle,
    sub: { ...typography.caption, marginTop: 1 },
  }),
);
