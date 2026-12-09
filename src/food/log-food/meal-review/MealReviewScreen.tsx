import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, GroupLabel, SheetNav } from '@shared/components/ui';
import { SwipeToRemove } from '../../components/SwipeToRemove/SwipeToRemove';
import type { RootStackParamList } from '@/navigation/types';
import { Meals } from '@/domain/food/models/meals';
import { dayTotals, fiberTotal } from '@/domain/food/models/foodEntry';
import { fiberText } from '@/domain/food/models/fiberText';
import { useFood } from '@/domain/food/FoodContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import ItemRow from '../../components/ItemRow/ItemRow';
import { ListNote } from '../components/ListNote/ListNote';
import type { LogFoodStackParamList } from '../navigation';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'MealReview'>;

/** Everything in the meal being added to, with its totals; tap a food to change or remove it. */
export default function MealReviewScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal } = route.params;
  const insets = useSafeAreaInsets();
  const { foodLog, removeFoodEntry } = useFood();
  const { showCalories, showMacros, showFiber } = useFoodDisplay();
  // Editing and saving live on the root stack, above this one.
  const root =
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();

  const label = Meals.OPTIONS.find((m) => m.key === meal)?.label ?? meal;
  const entries = foodLog.filter((f) => f.meal === meal);
  const totals = dayTotals(entries);

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.mealReview.review')}
        leftLabel={t('shared.action.back')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.done')}
        onRightPress={() => navigation.getParent()?.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <View style={s.head}>
          <Text style={s.name}>{label}</Text>
          <Text style={s.sub}>
            {t('food.mealReview.foods', { count: entries.length })}
            {showCalories
              ? t('food.mealReview.cal', {
                  calories: Math.round(totals.calories),
                })
              : ''}
          </Text>
        </View>

        {entries.length && (showMacros || showFiber) ? (
          <View style={s.macros}>
            {showMacros ? (
              <>
                <Macro
                  value={grams(totals.protein)}
                  label={t('food.mealReview.protein')}
                />
                <Macro
                  value={grams(totals.carbs)}
                  label={t('food.mealReview.carbs')}
                />
                <Macro
                  value={grams(totals.fat)}
                  label={t('food.mealReview.fat')}
                />
              </>
            ) : null}
            {showFiber ? (
              <Macro
                value={fiberText(fiberTotal(entries))}
                label={t('food.mealReview.fiber')}
              />
            ) : null}
          </View>
        ) : null}

        <GroupLabel>
          {entries.length
            ? t('food.mealReview.inTapAFood', { label: label.toLowerCase() })
            : t('food.mealReview.in', { label: label.toLowerCase() })}
        </GroupLabel>
        {entries.length ? (
          <Group>
            {entries.map((item) => (
              <SwipeToRemove
                key={item.id}
                onRemove={() => removeFoodEntry(item.id)}
              >
                <ItemRow
                  item={item}
                  onPress={() =>
                    root?.navigate('EditFood', { entryId: item.id })
                  }
                />
              </SwipeToRemove>
            ))}
          </Group>
        ) : (
          <ListNote>
            {t('food.mealReview.nothingInYet', { label: label.toLowerCase() })}
          </ListNote>
        )}

        <Pressable style={s.bigBtn} onPress={() => navigation.goBack()}>
          <Text style={s.bigBtnText}>{t('food.mealReview.addMoreFood')}</Text>
        </Pressable>
        {entries.length ? (
          <Pressable
            onPress={() => root?.navigate('SaveMeal', { meal })}
            hitSlop={8}
            style={s.link}
          >
            <Text style={s.linkText}>{t('food.mealReview.saveAsMeal')}</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </View>
  );
}

const grams = (v: number) =>
  t('food.mealReview.grams', { grams: formatNumber(Math.round(v)) });

function Macro({ value, label }: { value: string; label: string }) {
  const s = useStyles();
  return (
    <View style={{ flex: 1 }}>
      <Text style={s.macroVal}>{value}</Text>
      <Text style={s.macroLabel}>{label}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    head: { paddingVertical: space.md },
    name: {
      fontFamily: font.display,
      fontSize: 24,
      color: colors.ink,
      letterSpacing: -0.2,
    },
    sub: { ...typography.meta, marginTop: 4 },
    macros: {
      flexDirection: 'row',
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md,
    },
    macroVal: {
      fontFamily: font.bold,
      fontSize: 15,
      color: colors.ink,
      textAlign: 'center',
    },
    macroLabel: { ...typography.small, textAlign: 'center', marginTop: 1 },
    bigBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.lg,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: space.lg,
    },
    bigBtnText: { fontFamily: font.bold, fontSize: 15, color: colors.onAction },
    link: { alignItems: 'center', paddingVertical: 13, marginTop: 4 },
    linkText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.coral,
    },
  }),
);
