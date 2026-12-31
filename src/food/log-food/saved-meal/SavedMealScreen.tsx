import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { SheetNav } from '@shared/components/ui';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { SavedMealLimits } from '@/domain/saved-meals/models/savedMeals';
import type { LogFoodStackParamList } from '../navigation';
import { MealAdder, useMealAdder } from '../components/MealAdder/MealAdder';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';
import { useAnnounce } from '@shared/hooks/useAnnounce';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'SavedMeal'>;

export default function SavedMealScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal: initialMeal, mealId } = route.params;
  const insets = useSafeAreaInsets();
  const { meals, renameMeal, deleteMeal, startDraft } = useSavedMeals();
  const saved = meals.find((m) => m.id === mealId);
  const items = saved?.items ?? [];
  const adder = useMealAdder(items, initialMeal, navigation, saved);

  const [name, setName] = useState(saved?.name ?? '');
  const [nameError, setNameError] = useState<string | null>(null);
  useAnnounce(nameError);
  // Follow the stored name when it changes from elsewhere (e.g. after a refresh).
  useEffect(() => {
    if (saved) setName(saved.name);
  }, [saved?.name]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!saved) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.paper,
          paddingTop: insets.top,
        }}
      >
        <SheetNav
          title={t('food.savedMeal.savedMeal')}
          leftLabel={t('shared.action.back')}
          onLeftPress={() => navigation.goBack()}
        />
        <Text style={s.gone}>{t('food.savedMeal.thisMealIsNo')}</Text>
      </View>
    );
  }

  const saveName = () => {
    const error = renameMeal(saved.id, name);
    setNameError(error);
    if (error) setName(saved.name);
  };

  const editMeal = () => {
    startDraft(saved.id);
    navigation.navigate('MealEditor');
  };

  const confirmDelete = () =>
    confirm({
      title: t('food.savedMeal.deleteSavedMeal'),
      message: t('food.savedMeal.willBeRemovedFoods', { name: saved.name }),
      action: t('food.savedMeal.delete'),
      onConfirm: () => {
        deleteMeal(saved.id);
        navigation.goBack();
      },
    });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.savedMeal.savedMeal')}
        leftLabel={t('shared.action.back')}
        onLeftPress={() => navigation.goBack()}
        rightLabel={t('shared.action.add')}
        onRightPress={adder.add}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <View style={s.head}>
          <TextInput
            value={name}
            onChangeText={(v) => {
              setName(v);
              setNameError(null);
            }}
            onBlur={saveName}
            onSubmitEditing={saveName}
            maxLength={SavedMealLimits.MAX_NAME_LENGTH}
            returnKeyType='done'
            accessibilityLabel={t('food.savedMeal.mealName')}
            style={s.name}
          />
          {nameError ? (
            <Text style={s.error} accessibilityLiveRegion='polite'>
              {nameError}
            </Text>
          ) : null}
          <Text style={s.sub}>{adder.summary}</Text>
        </View>

        <MealAdder
          items={items}
          adder={adder}
          itemsLabel={t('food.savedMeal.inThisMeal')}
          scaleNoun={t('food.savedMeal.saved')}
        />

        <Pressable
          accessibilityRole='button'
          onPress={editMeal}
          hitSlop={8}
          style={s.editBtn}
        >
          <Text style={s.editText}>{t('food.savedMeal.editMeal')}</Text>
        </Pressable>

        <Pressable
          accessibilityRole='button'
          onPress={confirmDelete}
          hitSlop={8}
          style={s.deleteBtn}
        >
          <Text style={s.deleteText}>
            {t('food.savedMeal.deleteSavedMeal2')}
          </Text>
        </Pressable>
      </ScrollView>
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
      padding: 0,
    },
    error: { ...typography.meta, color: colors.danger, marginTop: space.xs },
    sub: { ...typography.meta, marginTop: space.xs },
    editBtn: { alignItems: 'center', paddingTop: space.lg },
    editText: { fontFamily: font.semibold, fontSize: 13.5, color: colors.ink },
    deleteBtn: { alignItems: 'center', paddingVertical: space.lg },
    deleteText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.danger,
    },
    gone: {
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      textAlign: 'center',
      padding: space.xl,
    },
  }),
);
