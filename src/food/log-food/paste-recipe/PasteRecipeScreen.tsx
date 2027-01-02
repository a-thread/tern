import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { GroupLabel, SheetNav } from '@shared/components/ui';
import { useAnnounce } from '@shared/hooks/useAnnounce';
import { t } from '@shared/i18n/i18n';
import { useCommonFoods } from '@/domain/common-foods/CommonFoodsContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import type { LogFoodStackParamList } from '../navigation';
import { matchIngredients } from './models/matchIngredient';
import { readRecipe } from './models/recipeText';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'PasteRecipe'>;

const MAX_LENGTH = 10000;

export default function PasteRecipeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const { index } = useCommonFoods();
  const { units } = useUnits();
  const { showTiers } = useFoodDisplay();
  const { startPastedDraft } = useSavedMeals();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  useAnnounce(error);

  const find = () => {
    const recipe = readRecipe(text);
    const found = matchIngredients(recipe.lines, index, { units, showTiers });
    // Lines that only lack an amount or type can still be finished in the editor.
    if (!found.items.length && !found.unread.some((u) => u.result))
      return setError(t('food.pasteRecipe.noFoodsFound'));
    startPastedDraft({
      name: recipe.name,
      servings: recipe.servings,
      ...found,
    });
    navigation.popTo('MealEditor');
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.pasteRecipe.title')}
        leftLabel={t('shared.action.back')}
        onLeftPress={() => navigation.goBack()}
        // In the header, so the keyboard can't cover it after a long paste.
        rightLabel={t('shared.action.add')}
        onRightPress={find}
        // The food list may still be loading.
        rightDisabled={!text.trim() || !index.entries.length}
      />
      {/* Outside the scroll, which a long paste leaves at its end. */}
      {error ? (
        <Text style={s.error} accessibilityLiveRegion='polite'>
          {error}
        </Text>
      ) : null}
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
        keyboardShouldPersistTaps='handled'
      >
        <GroupLabel>{t('food.pasteRecipe.oneOnEachLine')}</GroupLabel>
        <TextInput
          value={text}
          onChangeText={(v) => {
            setText(v);
            // The input drops whatever is past its limit.
            setError(
              v.length >= MAX_LENGTH ? t('food.pasteRecipe.cutOff') : null,
            );
          }}
          multiline
          autoFocus
          maxLength={MAX_LENGTH}
          placeholder={t('food.pasteRecipe.example')}
          placeholderTextColor={colors.ink3}
          accessibilityLabel={t('food.pasteRecipe.title')}
          style={s.input}
        />
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    input: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md,
      minHeight: 220,
      textAlignVertical: 'top',
      fontFamily: font.body,
      fontSize: 14,
      lineHeight: 22,
      color: colors.ink,
    },
    error: {
      ...typography.meta,
      color: colors.danger,
      paddingHorizontal: space.lg,
      paddingBottom: space.sm,
    },
  }),
);
