import React from 'react';
import { Icon } from '@shared/components/ui';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import type { RecentMeal } from '@/food/log-food/models/recentMeals';
import type { SavedMeal } from '@/domain/saved-meals/models/savedMeals';
import type { FoodLookup } from '../../hooks/useFoodLookup';
import { ListNote } from '@/food/log-food/components/ListNote/ListNote';
import { MealGroup } from '../MealGroup/MealGroup';
import { RecentMealRow } from '../RecentMealRow/RecentMealRow';
import { SavedMealRow } from '../SavedMealRow/SavedMealRow';
import { t } from '@shared/i18n/i18n';

export function LogFoodMealsTab({
  lookup,
  onNewMeal,
  onPasteRecipe,
  onOpenMeal,
  onOpenPastMeal,
}: {
  lookup: FoodLookup;
  onNewMeal: () => void;
  onPasteRecipe: () => void;
  onOpenMeal: (meal: SavedMeal) => void;
  onOpenPastMeal: (meal: RecentMeal) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { yourMeals, pastMeals, trimmed } = lookup;
  return (
    <>
      <Pressable
        accessibilityRole='button'
        style={s.newMeal}
        onPress={onNewMeal}
      >
        <Icon name='plus' size={15} color={colors.coral} />
        <Text style={s.newMealText}>{t('food.logFoodMealsTab.newMeal')}</Text>
      </Pressable>
      <Pressable
        accessibilityRole='button'
        style={s.newMeal}
        onPress={onPasteRecipe}
      >
        <Icon name='plus' size={15} color={colors.coral} />
        <Text style={s.newMealText}>
          {t('food.logFoodMealsTab.pasteRecipe')}
        </Text>
      </Pressable>
      {yourMeals.length ? (
        <MealGroup
          label={t('food.logFoodMealsTab.yourMeals')}
          meals={yourMeals}
          onPick={onOpenMeal}
          Row={SavedMealRow}
        />
      ) : null}
      {pastMeals.length ? (
        <MealGroup
          label={t('food.logFoodMealsTab.recentMeals')}
          meals={pastMeals}
          onPick={onOpenPastMeal}
          Row={RecentMealRow}
        />
      ) : null}
      {!yourMeals.length && !pastMeals.length ? (
        <ListNote>
          {trimmed
            ? t('food.logFoodMealsTab.nothingMatches', { trimmed })
            : t('food.logFoodMealsTab.mealsYouBuildOr')}
        </ListNote>
      ) : null}
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    newMeal: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      paddingHorizontal: 13,
      paddingVertical: space.md,
      marginTop: space.md,
    },
    newMealText: {
      fontFamily: font.semibold,
      fontSize: 14,
      color: colors.coral,
    },
  }),
);
