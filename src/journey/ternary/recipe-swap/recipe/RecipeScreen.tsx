import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useTernary } from '@/domain/ternary/TernaryContext';
import {
  isKept,
  keepRecipe,
  unkeepRecipe,
} from '@/domain/ternary/models/recipeSwap';
import { stopNamed } from '@/domain/ternary/models/stopover';
import { ReportKind } from '@/domain/ternary/models/ternary';
import { useTernaryNavigation } from '@/navigation/useAppNavigation';
import type { TernaryStackParamList } from '../../navigation';
import { TernaryPage } from '../../components/TernaryPage/TernaryPage';
import {
  ButtonTone,
  TernaryButton,
} from '../../components/TernaryButton/TernaryButton';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { findMealByName } from '@/domain/saved-meals/models/savedMeals';
import { servingsText } from '@/domain/food/models/servings';
import { cleanFoodName } from '@/domain/food/models/foodName';
import { QuietLink } from './components/QuietLink/QuietLink';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<TernaryStackParamList, 'Recipe'>;

/**
 * One recipe from the swap: who shared it, its foods with their amounts, and saving it to your
 * own meals, ready to log. Its nutrition is never shown here; once saved it's yours, shown
 * your way. A friend's recipe can be reported; nobody is told.
 */
export default function RecipeScreen({ route }: Props) {
  const s = useStyles();
  const { ternary, report, removeDish } = useTernary();
  const { meals, saveSharedMeal } = useSavedMeals();
  const { settings, updateSettings } = useSettings();
  const toast = useToast();
  const navigation = useTernaryNavigation();
  const { id } = route.params;

  const dish = ternary?.dishes.find((d) => d.id === id);
  const keptOne = settings.keptRecipes.find((k) => k.id === id);
  const recipe = dish ?? keptOne;
  if (!recipe) {
    return (
      <TernaryPage title={t('journey.recipe.recipe')}>
        <FootNote>{t('journey.recipe.thisRecipeIsntShared')}</FootNote>
      </TernaryPage>
    );
  }

  const yours = Boolean(dish?.yours);
  const kept = isKept(settings.keptRecipes, id);
  const from = yours ? t('journey.recipe.you') : recipe.fromName;
  const where = dish ? stopNamed(dish.stop)?.name : undefined;

  // A recipe with amounts saves straight to your meals, ready to log; older shares only list foods.
  const items = dish?.items;
  // From your meals themselves, so deleting it there lets it be saved again.
  const inMeals = Boolean(findMealByName(meals, recipe.name));
  const saveToMeals = () => {
    if (!dish || !items) return;
    const outcome = saveSharedMeal(dish.name, items, dish.servings ?? 1);
    if (!outcome.ok) {
      toast.show(outcome.error);
      return;
    }
    updateSettings({ keptRecipes: keepRecipe(settings.keptRecipes, dish) });
    toast.show(t('journey.recipe.savedToYourMeals'));
  };

  const toggleKeep = () => {
    if (kept) {
      updateSettings({ keptRecipes: unkeepRecipe(settings.keptRecipes, id) });
      return;
    }
    if (!dish) return;
    updateSettings({ keptRecipes: keepRecipe(settings.keptRecipes, dish) });
    toast.show(t('journey.recipe.keptItsUnderKept'));
  };

  const askRemove = () =>
    confirm({
      title: t('journey.recipe.stopSharingThisMeal'),
      message: t('journey.recipe.friendsWontSeeAny', { name: recipe.name }),
      action: t('journey.recipe.stopSharing'),
      onConfirm: async () => {
        try {
          await removeDish(id);
          navigation.goBack();
        } catch (e) {
          console.warn('Could not stop sharing a recipe', e);
          toast.show(t('journey.recipe.couldntDoThatJust'));
        }
      },
    });

  const askReport = () =>
    confirm({
      title: t('journey.recipe.reportThisRecipe'),
      message: t('journey.recipe.willBeSentTo', {
        name: recipe.name,
        fromName: recipe.fromName,
      }),
      action: t('journey.recipe.report'),
      onConfirm: async () => {
        try {
          await report(ReportKind.Dish, id);
          toast.show(t('journey.recipe.thanksItsBeenReported'));
        } catch (e) {
          console.warn('Could not report a recipe', e);
          toast.show(t('journey.recipe.couldntReportThatJust'));
        }
      },
    });

  return (
    <TernaryPage title={t('journey.recipe.recipe')}>
      <Text style={s.from}>
        {where
          ? t('journey.recipe.sharedByAt', { from, where })
          : t('journey.recipe.sharedBy', { from })}
      </Text>
      <Text style={s.name}>{recipe.name}</Text>

      <GroupLabel>
        {items && (dish?.servings ?? 1) > 1
          ? t('journey.recipe.whatsInItMakes', {
              servings: dish?.servings ?? 1,
            })
          : t('journey.recipe.whatsInIt')}
      </GroupLabel>
      <Group>
        {items
          ? items.map((item, i) => (
              <Row
                key={`${item.name}-${i}`}
                title={cleanFoodName(item.name, item.brand)}
                value={servingsText(item.servings, item.servingLabel)}
              />
            ))
          : recipe.foods.map((food) => (
              <Row key={food} title={cleanFoodName(food)} />
            ))}
      </Group>

      {yours && (
        <TernaryButton
          label={t('journey.recipe.stopSharing')}
          outline
          onPress={askRemove}
        />
      )}
      {!yours && items && (
        <TernaryButton
          label={
            inMeals
              ? t('journey.recipe.inYourMeals')
              : t('journey.recipe.saveToMyMeals')
          }
          tone={ButtonTone.Aurora}
          outline={inMeals}
          disabled={inMeals}
          onPress={saveToMeals}
        />
      )}
      {!yours && !items && (
        <TernaryButton
          label={
            kept
              ? t('journey.recipe.keptToCookRemove')
              : t('journey.recipe.keepThisRecipe')
          }
          outline={kept}
          onPress={toggleKeep}
        />
      )}

      {!yours && (dish || kept) ? (
        <View style={s.more}>
          {/* A saved recipe stays kept until taken off the list here. */}
          {items && kept ? (
            <QuietLink
              label={t('journey.recipe.removeFromKeptTo')}
              onPress={toggleKeep}
            />
          ) : null}
          {dish ? (
            <QuietLink
              label={t('journey.recipe.reportThisRecipe2')}
              onPress={askReport}
            />
          ) : null}
        </View>
      ) : null}
    </TernaryPage>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    from: { ...typography.label, marginTop: space.md },
    name: {
      ...typography.screenTitle,
      marginTop: space.xs,
      marginBottom: space.sm,
    },
    more: { marginTop: space.md },
  }),
);
