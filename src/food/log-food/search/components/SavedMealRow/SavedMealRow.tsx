import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import {
  isRecipe,
  savedMealTotals,
  type SavedMeal,
} from '@/domain/saved-meals/models/savedMeals';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';

/** A saved meal: its name, how many foods it holds and, if shown, its calories. */
export function SavedMealRow({
  meal,
  onPress,
}: {
  meal: SavedMeal;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const { showCalories } = useFoodDisplay();
  // A recipe shows one serving, since that is what gets logged.
  const cals = Math.round(savedMealTotals(meal.items).calories / meal.servings);
  const n = meal.items.length;
  return (
    <Row
      icon={
        <IconBadge bg={colors.doveTint} size={19}>
          <Icon name='bookmark-outline' size={15} color={colors.ink2} />
        </IconBadge>
      }
      title={meal.name}
      sub={`${n} ${n === 1 ? 'food' : 'foods'}${showCalories ? ` · ${cals} cal${isRecipe(meal) ? ' per serving' : ''}` : ''}`}
      chevron
      onPress={onPress}
    />
  );
}
