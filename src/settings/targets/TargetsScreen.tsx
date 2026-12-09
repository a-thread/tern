import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { space } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import {
  Group,
  FootNote,
  PushHeader,
  ToggleRow,
  SegmentedControl,
} from '@shared/components/ui';
import { useSettings } from '../../domain/settings/SettingsContext';
import { CaloriesTab } from './components/CaloriesTab/CaloriesTab';
import { MacrosTab } from './components/MacrosTab/MacrosTab';
import { t } from '@shared/i18n/i18n';

enum Tab {
  Calories = 'calories',
  Macros = 'macros',
}
const TABS = Object.values(Tab);
const TAB_LABEL: Record<Tab, string> = {
  [Tab.Calories]: t('settings.targets.calories'),
  [Tab.Macros]: t('settings.targets.macros'),
};

/** Settings › Targets: calories and macros, each tracked on its own switch, and their targets. */
export default function TargetsScreen() {
  const { colors } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const [picked, setPicked] = useState<Tab>(Tab.Calories);
  const { trackCalories, trackMacros } = settings;

  // With only one of the two tracked there is nothing to switch between.
  const tab = !trackMacros
    ? Tab.Calories
    : !trackCalories
      ? Tab.Macros
      : picked;

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.targets.targets')}
        backLabel={t('shared.action.back')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <Group style={{ marginTop: 6 }}>
          <ToggleRow
            title={t('settings.targets.trackCalories')}
            sub={t('settings.targets.aDailyCalorieTarget')}
            on={trackCalories}
            onToggle={(v) => updateSettings({ trackCalories: v })}
          />
          <ToggleRow
            title={t('settings.targets.trackMacros')}
            sub={t('settings.targets.proteinCarbAndFat')}
            on={trackMacros}
            onToggle={(v) => updateSettings({ trackMacros: v })}
          />
          <ToggleRow
            title={t('settings.targets.trackFiber')}
            sub={t('settings.targets.fiberWithNoTarget')}
            on={settings.trackFiber}
            onToggle={(v) => updateSettings({ trackFiber: v })}
          />
        </Group>

        {trackCalories || trackMacros ? (
          <>
            {trackCalories && trackMacros ? (
              <SegmentedControl
                style={{ marginTop: space.md }}
                options={TABS}
                value={tab}
                onChange={setPicked}
                label={(t) => TAB_LABEL[t]}
              />
            ) : null}

            {tab === Tab.Calories ? <CaloriesTab /> : <MacrosTab />}

            <FootNote>{t('settings.targets.targetsAreAReference')}</FootNote>
          </>
        ) : (
          <FootNote>{t('settings.targets.mealsStillLogCalories')}</FootNote>
        )}
      </ScrollView>
    </View>
  );
}
