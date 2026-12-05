import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import LoadingBird from '@shared/components/LoadingBird/LoadingBird';
import { SheetNav } from '@shared/components/ui';
import { useLoggedFoods } from '../hooks/useLoggedFoods';
import type { LogFoodStackParamList } from '../navigation';
import { MealAdder, useMealAdder } from '../components/MealAdder/MealAdder';
import { t } from '@shared/i18n/i18n';

type Props = NativeStackScreenProps<LogFoodStackParamList, 'RecentMeal'>;

/** A meal you've already logged: what was in it, and one tap to log it again. */
export default function RecentMealScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const s = useStyles();
  const { meal: initialMeal, recentId } = route.params;
  const insets = useSafeAreaInsets();
  const { meals, loaded } = useLoggedFoods();
  const recent = meals.find((m) => m.id === recentId);
  const items = recent?.items ?? [];
  const adder = useMealAdder(items, initialMeal, navigation);

  if (!recent) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.paper,
          paddingTop: insets.top,
        }}
      >
        <SheetNav
          title={t('food.recentMeal.recentMeal')}
          leftLabel={t('shared.action.back')}
          onLeftPress={() => navigation.goBack()}
        />
        {loaded ? (
          <Text style={s.gone}>{t('food.recentMeal.thisMealIsntIn')}</Text>
        ) : (
          <LoadingBird
            size={48}
            color={colors.ink3}
            style={{ alignSelf: 'center', marginTop: space.xl }}
          />
        )}
      </View>
    );
  }

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <SheetNav
        title={t('food.recentMeal.recentMeal')}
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
          <Text style={s.name}>{recent.title}</Text>
          <Text style={s.sub}>{adder.summary}</Text>
        </View>

        <MealAdder
          items={items}
          adder={adder}
          itemsLabel={t('food.recentMeal.whatYouHad')}
          scaleNoun={t('food.recentMeal.logged')}
        />

        <Text style={s.note}>
          {t('food.recentMeal.addingThisDoesntChange')}
        </Text>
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
    },
    sub: { ...typography.meta, marginTop: 4 },
    note: {
      fontFamily: font.body,
      fontSize: 12,
      color: colors.ink2,
      textAlign: 'center',
      paddingTop: space.lg,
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
