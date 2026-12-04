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

const PREVIEW_ITEMS = [
  { tier: 1 as const, name: 'Greek yogurt with berries', calories: 210 },
  { tier: 3 as const, name: 'Turkey sandwich', calories: 460 },
  { tier: 4 as const, name: 'Graham crackers', calories: 130 },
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
        title='Food display'
        backLabel='Food'
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <GroupLabel>Friends’ food</GroupLabel>
        <Group>
          <ToggleRow
            title='Hide friends’ food'
            sub='Hides the recipes friends share in a ternary'
            on={settings.hideFriendsFood}
            onToggle={(v) => updateSettings({ hideFriendsFood: v })}
          />
        </Group>
        <FootNote>For when seeing what friends eat isn’t helping.</FootNote>

        <GroupLabel>Processing labels</GroupLabel>
        <Group>
          <ToggleRow
            title='Show processing level'
            sub='Color and NOVA number on each food, and a slide on the intake bars'
            on={settings.showTiers}
            onToggle={(v) => updateSettings({ showTiers: v })}
          />
          {showTiers ? (
            <ToggleRow
              title='Show number as well as color'
              sub='Recommended — readable without color vision'
              on={settings.showTierNumber}
              onToggle={(v) => updateSettings({ showTierNumber: v })}
            />
          ) : null}
        </Group>
        <FootNote>
          NOVA is a food-science scale for how processed something is — not a
          measure of how "good" it is. Turn it off entirely if it isn't useful
          to you.
        </FootNote>

        <Text style={s.previewLabel}>Preview</Text>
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

        <GroupLabel>Calories</GroupLabel>
        {settings.trackCalories ? (
          <Group>
            <ToggleRow
              title='Show calorie counts'
              sub="Hide if you'd rather track meals without numbers"
              on={settings.showCalories}
              onToggle={(v) => updateSettings({ showCalories: v })}
            />
          </Group>
        ) : (
          <FootNote>
            Calorie tracking is off, so no calorie numbers are shown. Turn it on
            under Settings → Food → Calorie & macro targets.
          </FootNote>
        )}
        {hasIntakeSummary ? (
          <>
            <GroupLabel>Intake bars</GroupLabel>
            <Group>
              <ToggleRow
                title='Show intake bars'
                sub={
                  tracksNutrients
                    ? 'Nutrient totals at the top of the Food page.'
                    : 'Your processing-level split at the top of the Food page.'
                }
                on={settings.showIntakeBars}
                onToggle={(v) => updateSettings({ showIntakeBars: v })}
              />
            </Group>
            <FootNote>{intakeBarsNote(settings)}</FootNote>
            {tracksNutrients ? (
              <FootNote>
                Tern never shows exercise as "earning back" calories, and won't
                warn you for going over a target.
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
