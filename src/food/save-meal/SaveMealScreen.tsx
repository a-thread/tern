import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, SheetNav, ToggleRow } from '@shared/components/ui';
import { TextField } from '../components/TextField/TextField';
import { MealServingsRow } from '../components/MealServingsRow/MealServingsRow';
import { RecipeServings } from '../components/RecipeServings/RecipeServings';
import { useReplaceWithShare } from './hooks/useReplaceWithShare';
import type { RootStackParamList } from '../../navigation/types';
import { useToast } from '@shared/state/ToastContext';
import { Meals } from '../../domain/food/models/meals';
import { formatCount } from '../../domain/food/models/servings';
import { useFood } from '../../domain/food/FoodContext';
import { useSavedMeals } from '../../domain/saved-meals/SavedMealsContext';
import {
  findMealByName,
  isRecipe,
  recipeClash,
  validateMealName,
  SavedMealLimits,
} from '../../domain/saved-meals/models/savedMeals';
import { useFoodDisplay } from '../../domain/food/hooks/useFoodDisplay';
import ItemRow from '../components/ItemRow/ItemRow';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<RootStackParamList, 'SaveMeal'>;

/** Several servings makes a recipe, and today's log can swap the pot for the share eaten. */
export default function SaveMealScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal } = route.params;
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { workingLog: foodLog } = useFood();
  const { meals, saveMeal } = useSavedMeals();
  const { showCalories } = useFoodDisplay();
  const replaceWithShare = useReplaceWithShare();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [servings, setServings] = useState(SavedMealLimits.MIN_SERVINGS);
  const [logShare, setLogShare] = useState(true);
  const [eaten, setEaten] = useState(1);
  const recipe = isRecipe({ servings });

  const items = foodLog.filter((f) => f.meal === meal);
  const mealLabel = Meals.OPTIONS.find((m) => m.key === meal)?.label ?? meal;
  const calories = Math.round(
    items.reduce((sum, f) => sum + f.calories * f.servings, 0),
  );

  const submit = () => {
    const problem = validateMealName(name);
    if (problem) return setError(problem);

    const save = () => {
      const result = saveMeal(name, items, servings);
      if (!result.ok) return setError(result.error);
      const saved = result.replaced
        ? t('food.saveMeal.updated', { name: result.meal.name })
        : t('food.saveMeal.saved', { name: result.meal.name });
      const undo =
        recipe && logShare ? replaceWithShare(items, result.meal, eaten) : null;
      const share = Math.min(eaten, servings);
      if (undo)
        toast.show(
          t('food.saveMeal.nowShowsServings', {
            count: share,
            saved,
            mealLabel,
            total: formatCount(share),
          }),
          { label: t('shared.action.undo'), onPress: undo },
        );
      else
        toast.show(
          recipe ? t('food.saveMeal.servings', { saved, servings }) : saved,
        );
      navigation.goBack();
    };

    const existing = findMealByName(meals, name);
    // A recipe is only replaced by another recipe, so say so before asking to replace it.
    if (existing && isRecipe(existing) && !recipe)
      return setError(recipeClash(existing.name));
    if (existing) {
      confirm({
        title: t('food.saveMeal.replace', { name: existing.name }),
        message: recipe
          ? t('food.saveMeal.theSavedMealWill', { servings })
          : t('food.saveMeal.theSavedMealWill2'),
        action: t('food.saveMeal.replace2'),
        destructive: false,
        onConfirm: save,
      });
    } else {
      save();
    }
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.saveMeal.saveAsMeal')}
        leftLabel={t('shared.action.cancel')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.save')}
        onRightPress={items.length ? submit : undefined}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <GroupLabel>{t('food.saveMeal.name')}</GroupLabel>
        <TextField
          value={name}
          onChangeText={(v) => {
            setName(v);
            setError(null);
          }}
          placeholder={t('food.saveMeal.eGUsual', {
            mealLabel: mealLabel.toLowerCase(),
          })}
          maxLength={SavedMealLimits.MAX_NAME_LENGTH}
          autoFocus
          onSubmitEditing={submit}
          accessibilityLabel={t('food.saveMeal.mealName')}
          error={error}
        />

        <GroupLabel>
          {showCalories
            ? t('food.saveMeal.foodsFromCal', {
                count: items.length,
                mealLabel,
                calories,
              })
            : t('food.saveMeal.foodsFrom', { count: items.length, mealLabel })}
        </GroupLabel>
        {items.length ? (
          <Group>
            {items.map((item) => (
              <ItemRow key={item.id} item={item} />
            ))}
          </Group>
        ) : (
          <Text style={s.empty}>
            {t('food.saveMeal.nothingIsLoggedIn', {
              mealLabel: mealLabel.toLowerCase(),
            })}
          </Text>
        )}
        <Text style={s.note}>{t('food.saveMeal.theFoodsAreSaved')}</Text>

        <GroupLabel>{t('food.saveMeal.batchSize')}</GroupLabel>
        <MealServingsRow
          value={servings}
          onChange={setServings}
          title={t('food.saveMeal.wholeBatchMakes')}
          sub={
            recipe
              ? t('food.saveMeal.loggedByTheServing')
              : t('food.saveMeal.leaveAt1For')
          }
        />
        {recipe ? (
          <>
            <GroupLabel>
              {t('food.saveMeal.todays', {
                mealLabel: mealLabel.toLowerCase(),
              })}
            </GroupLabel>
            <Group>
              <ToggleRow
                title={t('food.saveMeal.logOnlyWhatI')}
                sub={
                  logShare
                    ? t('food.saveMeal.insteadOfTheWhole')
                    : t('food.saveMeal.theWholeBatchStays')
                }
                on={logShare}
                onToggle={setLogShare}
              />
            </Group>
            {logShare ? (
              <View style={s.share}>
                <RecipeServings
                  value={Math.min(eaten, servings)}
                  makes={servings}
                  onChange={setEaten}
                  title={t('food.saveMeal.iAte')}
                  sub={t('food.saveMeal.ofTheServings', { servings })}
                />
              </View>
            ) : null}
          </>
        ) : null}

        <Pressable
          style={[s.bigBtn, !items.length && { opacity: 0.45 }]}
          onPress={submit}
          disabled={!items.length}
        >
          <Text style={s.bigBtnText}>{t('food.saveMeal.saveMeal')}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    empty: {
      fontFamily: font.body,
      fontSize: 13,
      color: colors.ink2,
      padding: space.md,
    },
    note: {
      ...typography.caption,
      lineHeight: 17,
      marginTop: space.sm,
      marginHorizontal: 4,
    },
    share: { marginTop: space.sm },
    bigBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: space.lg,
    },
    bigBtnText: { fontFamily: font.bold, fontSize: 15, color: colors.onAction },
  }),
);
