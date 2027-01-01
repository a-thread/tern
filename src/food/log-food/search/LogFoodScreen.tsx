import React, { useEffect, useRef, useState } from 'react';
import { FoodFilter } from './models/foodFilter';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StackActions } from '@react-navigation/native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { SheetNav, FootNote, SegmentedControl } from '@shared/components/ui';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import type { RecentMeal } from '../models/recentMeals';
import type { SavedMeal } from '@/domain/saved-meals/models/savedMeals';
import { describeAdditions } from '../models/sessionAdditions';
import { useFood } from '@/domain/food/FoodContext';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { useMealCheckIns } from '@/domain/meal-check-ins/MealCheckInsContext';
import { useSessionAdditions } from '../hooks/useSessionAdditions';
import { useAnnounceAddition } from '../hooks/useAnnounceAddition';
import { useFoodLookup } from './hooks/useFoodLookup';
import AddedBanner from '../components/AddedBanner/AddedBanner';
import { FoodGroup } from './components/FoodGroup/FoodGroup';
import { FoodSearchBar } from './components/FoodSearchBar/FoodSearchBar';
import { ListNote } from '../components/ListNote/ListNote';
import { LogFoodAllTab } from './components/LogFoodAllTab/LogFoodAllTab';
import { LogFoodMealsTab } from './components/LogFoodMealsTab/LogFoodMealsTab';
import { PackagedMatches } from './components/PackagedMatches/PackagedMatches';
import type { LogFoodStackParamList } from '../navigation';
import { mealWord } from '@/domain/food/models/meals';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'Search'>;

export default function LogFoodScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  // `pick`: choosing a food for a saved meal being built, not logging to today.
  const { meal, pick: pickMode } = route.params;
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState(route.params.query ?? '');
  const [filter, setFilter] = useState<FoodFilter>(FoodFilter.All);

  // Adding a food returns here, so confirm what went in and offer Done. (Not when
  // choosing foods for a saved meal: those go to the meal being edited.)
  const added = useSessionAdditions();
  const addedMessage = pickMode ? null : describeAdditions(added);
  useAnnounceAddition(addedMessage, navigation);
  const { draft, startDraft, fixingText } = useSavedMeals();
  const filters = pickMode
    ? Object.values(FoodFilter).filter((f) => f !== FoodFilter.Meals)
    : Object.values(FoodFilter);

  // Clear the query after adding: a stale one hides your own foods and meals.
  const goneIn = pickMode ? (draft?.items.length ?? 0) : added.length;
  const lastGoneIn = useRef(goneIn);
  useEffect(() => {
    if (goneIn > lastGoneIn.current) setQuery('');
    lastGoneIn.current = goneIn;
  }, [goneIn]);

  // Review shows everything in the meal being added to (or the saved meal being built).
  const { workingLog: foodLog } = useFood();
  const inMealCount = pickMode
    ? (draft?.items.length ?? 0)
    : foodLog.filter((f) => f.meal === meal).length;
  // Once food is in, offer the meal check-in (while it's on and not yet done for this meal).
  const mealCheckIns = useMealCheckIns();
  const offerCheckIn =
    addedMessage !== null &&
    mealCheckIns.enabled &&
    !mealCheckIns.forMeal(meal);
  // Takes the place of Add food, so closing the check-in lands back where logging began.
  const checkInOnMeal = () =>
    navigation
      .getParent()
      ?.dispatch(StackActions.replace('MealCheckIn', { meal }));

  const reviewMeal = () =>
    // Not just back: "Change food" has a details screen between this and the meal.
    pickMode
      ? navigation.popTo('MealEditor')
      : navigation.navigate('MealReview', { meal });

  const lookup = useFoodLookup({
    query,
    filter,
    pickMode: Boolean(pickMode),
    meal,
  });
  const { trimmed, recent } = lookup;

  // Every result carries nutrition (results without it are filtered out), so
  // it always goes to the details screen; only a missing food type is asked for there.
  const pickFood = (result: SearchResult) =>
    navigation.navigate('FoodDetail', { meal, result, pick: pickMode });
  const openMeal = (m: SavedMeal) =>
    navigation.navigate('SavedMeal', { meal, mealId: m.id });
  const openPastMeal = (m: RecentMeal) =>
    navigation.navigate('RecentMeal', { meal, recentId: m.id });
  const newMeal = () => {
    startDraft();
    navigation.navigate('MealEditor');
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={
          pickMode
            ? t('food.logFood.addFoodToMeal')
            : t('food.logFood.addTo', { meal: mealWord(meal) })
        }
        leftLabel={
          addedMessage ? t('shared.action.done') : t('shared.action.cancel')
        }
        onLeftPress={() =>
          pickMode ? navigation.goBack() : navigation.getParent()?.goBack()
        }
        rightLabel={
          inMealCount ? t('food.logFood.review', { inMealCount }) : undefined
        }
        onRightPress={reviewMeal}
      />

      <FoodSearchBar
        value={query}
        onChange={setQuery}
        onScan={() =>
          navigation.navigate('BarcodeScan', { meal, pick: pickMode })
        }
        busy={filter === FoodFilter.All && lookup.pending}
      />

      {pickMode && fixingText ? (
        <Text style={s.adding}>
          {t('food.logFood.adding', { line: fixingText })}
        </Text>
      ) : null}

      <SegmentedControl
        options={filters}
        value={filter}
        onChange={setFilter}
        label={(f) => t(`food.filter.${f}`)}
        style={s.seg}
      />

      {addedMessage ? <AddedBanner message={addedMessage} /> : null}
      {offerCheckIn ? (
        <Pressable
          onPress={checkInOnMeal}
          hitSlop={8}
          style={s.checkIn}
          accessibilityRole='button'
        >
          <Text style={s.ghostText}>
            {t('food.logFood.doneEatingHowWas', { meal: mealWord(meal) })}
          </Text>
        </Pressable>
      ) : null}

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        {filter === FoodFilter.All ? (
          <LogFoodAllTab
            lookup={lookup}
            onPickFood={pickFood}
            onOpenMeal={openMeal}
            onOpenPastMeal={openPastMeal}
          />
        ) : null}

        {filter === FoodFilter.Meals ? (
          <LogFoodMealsTab
            lookup={lookup}
            onNewMeal={newMeal}
            onOpenMeal={openMeal}
            onOpenPastMeal={openPastMeal}
          />
        ) : null}

        {filter === FoodFilter.Recent && recent.length > 0 && (
          <FoodGroup
            label={t('food.logFood.loggedRecently')}
            foods={recent}
            onPick={pickFood}
          />
        )}
        {filter === FoodFilter.Recent && recent.length === 0 && (
          <ListNote>
            {trimmed
              ? t('food.logFood.nothingRecentMatches', { trimmed })
              : t('food.logFood.nothingLoggedInThe')}
          </ListNote>
        )}

        <Pressable
          accessibilityRole='button'
          onPress={() =>
            navigation.navigate('ManualFoodEntry', { meal, pick: pickMode })
          }
          style={s.ghostBtn}
        >
          <Text style={s.ghostText}>
            {t('food.logFood.createAFoodManually')}
          </Text>
        </Pressable>

        {/* Arrives late, so below the button: it mustn't move under a tap. */}
        <PackagedMatches matches={lookup.lockedMatches} />

        <FootNote>{t('food.logFood.nutritionDataFromUsda')}</FootNote>
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    adding: {
      ...typography.meta,
      marginHorizontal: space.lg,
      marginTop: space.xs,
    },
    seg: { marginHorizontal: space.lg, marginVertical: space.md },
    ghostBtn: {
      alignItems: 'center',
      paddingVertical: 11,
      marginTop: space.xs,
    },
    checkIn: { alignItems: 'center', paddingBottom: space.sm },
    ghostText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.coral,
    },
  }),
);
