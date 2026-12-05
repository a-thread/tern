import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  FootNote,
  PushHeader,
  ToggleRow,
} from '@shared/components/ui';
import { TierDot } from '@shared/components/TierDot';
import { useFoodDisplay } from '../../domain/food/hooks/useFoodDisplay';
import { useSettings } from '../../domain/settings/SettingsContext';
import { intakeBarsNote } from './models/intakeBarsNote';
import { t } from '@shared/i18n/i18n';

const PREVIEW_ITEMS = [
  {
    tier: 1 as const,
    name: t('settings.foodDisplay.greekYogurtWithBerries'),
    calories: 210,
  },
  {
    tier: 3 as const,
    name: t('settings.foodDisplay.turkeySandwich'),
    calories: 460,
  },
  {
    tier: 4 as const,
    name: t('settings.foodDisplay.grahamCrackers'),
    calories: 130,
  },
];

export default function FoodDisplayScreen() {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { showTiers, showCalories, tracksNutrients, hasIntakeSummary } =
    useFoodDisplay();

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.foodDisplay.foodDisplay')}
        backLabel={t('settings.foodDisplay.food')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <GroupLabel>{t('settings.foodDisplay.friendsFood')}</GroupLabel>
        <Group>
          <ToggleRow
            title={t('settings.foodDisplay.hideFriendsFood')}
            sub={t('settings.foodDisplay.hidesTheRecipesFriends')}
            on={settings.hideFriendsFood}
            onToggle={(v) => updateSettings({ hideFriendsFood: v })}
          />
        </Group>
        <FootNote>{t('settings.foodDisplay.forWhenSeeingWhat')}</FootNote>

        <GroupLabel>{t('settings.foodDisplay.processingLabels')}</GroupLabel>
        <Group>
          <ToggleRow
            title={t('settings.foodDisplay.showProcessingLevel')}
            sub={t('settings.foodDisplay.colorAndNovaNumber')}
            on={settings.showTiers}
            onToggle={(v) => updateSettings({ showTiers: v })}
          />
          {showTiers ? (
            <ToggleRow
              title={t('settings.foodDisplay.showNumberAsWell')}
              sub={t('settings.foodDisplay.recommendedReadableWithoutColor')}
              on={settings.showTierNumber}
              onToggle={(v) => updateSettings({ showTierNumber: v })}
            />
          ) : null}
        </Group>
        <FootNote>{t('settings.foodDisplay.novaIsAFood')}</FootNote>

        <Text style={s.previewLabel}>{t('settings.foodDisplay.preview')}</Text>
        <View style={s.previewCard}>
          {PREVIEW_ITEMS.map((item) => (
            <View key={item.name} style={s.previewRow}>
              {showTiers ? (
                <TierDot
                  tier={item.tier}
                  color={tierColors[item.tier]}
                  showNumber={settings.showTierNumber}
                />
              ) : null}
              <Text style={s.previewName}>{item.name}</Text>
              {showCalories ? (
                <Text style={s.previewCals}>{item.calories}</Text>
              ) : null}
            </View>
          ))}
        </View>

        <GroupLabel>{t('settings.foodDisplay.calories')}</GroupLabel>
        {settings.trackCalories ? (
          <Group>
            <ToggleRow
              title={t('settings.foodDisplay.showCalorieCounts')}
              sub={t('settings.foodDisplay.hideIfYoudRather')}
              on={settings.showCalories}
              onToggle={(v) => updateSettings({ showCalories: v })}
            />
          </Group>
        ) : (
          <FootNote>{t('settings.foodDisplay.calorieTrackingIsOff')}</FootNote>
        )}
        {hasIntakeSummary ? (
          <>
            <GroupLabel>{t('settings.foodDisplay.intakeBars')}</GroupLabel>
            <Group>
              <ToggleRow
                title={t('settings.foodDisplay.showIntakeBars')}
                sub={
                  tracksNutrients
                    ? t('settings.foodDisplay.nutrientTotalsAtThe')
                    : t('settings.foodDisplay.yourProcessingLevelSplit')
                }
                on={settings.showIntakeBars}
                onToggle={(v) => updateSettings({ showIntakeBars: v })}
              />
            </Group>
            <FootNote>{intakeBarsNote(settings)}</FootNote>
            {tracksNutrients ? (
              <FootNote>
                {t('settings.foodDisplay.ternNeverShowsExercise')}
              </FootNote>
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    previewLabel: {
      ...typography.tick,
      marginTop: space.md,
      marginLeft: space.xs + 2,
    },
    previewCard: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: 8,
    },
    previewRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 6,
    },
    previewName: {
      flex: 1,
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink,
    },
    previewCals: typography.caption,
  }),
);
