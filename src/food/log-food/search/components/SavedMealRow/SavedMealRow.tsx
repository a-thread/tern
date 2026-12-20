import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { IconBadge, Row, Icon } from '@shared/components/ui';
import {
  isRecipe,
  savedMealTotals,
  type SavedMeal,
} from '@/domain/saved-meals/models/savedMeals';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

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
  const cals = formatNumber(
    Math.round(savedMealTotals(meal.items).calories / meal.servings),
  );
  const n = meal.items.length;
  function sub() {
    if (!showCalories) return t('food.savedMealRow.foods', { count: n });
    return isRecipe(meal)
      ? t('food.savedMealRow.foodsCalPerServing', { count: n, cals })
      : t('food.savedMealRow.foodsCal', { count: n, cals });
  }
  return (
    <Row
      icon={
        <IconBadge bg={colors.doveTint} size={19}>
          <Icon name='bookmark-outline' size={15} color={colors.ink2} />
        </IconBadge>
      }
      title={meal.name}
      sub={sub()}
      chevron
      onPress={onPress}
    />
  );
}
