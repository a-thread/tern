import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { TabHeader } from '@shared/components/TabHeader/TabHeader';
import { FootNote, SegmentedControl } from '@shared/components/ui';
import { useDayKey } from '@shared/hooks/useDayKey';
import { monthName } from '@shared/utils/date';
import { TrendRanges, TrendRange } from './models/trendRange';
import { StepsTrendCard } from './components/StepsTrendCard/StepsTrendCard';
import { WeightTrendCard } from './components/WeightTrendCard/WeightTrendCard';
import { CaloriesTrendCard } from './components/CaloriesTrendCard/CaloriesTrendCard';
import { EnergyTrendCard } from './components/EnergyTrendCard/EnergyTrendCard';
import { MovementTrendCard } from './components/MovementTrendCard/MovementTrendCard';
import WaterTrendCard from './components/WaterTrendCard/WaterTrendCard';
import MoodTrendCard from './components/MoodTrendCard/MoodTrendCard';
import { DigestionTrendCard } from './components/DigestionTrendCard/DigestionTrendCard';
import { SleepTrendCard } from './components/SleepTrendCard/SleepTrendCard';
import NotesTrendCard from './components/NotesTrendCard/NotesTrendCard';
import { ConsistencyCard } from './components/ConsistencyCard/ConsistencyCard';
import { useSettings } from '../domain/settings/SettingsContext';
import { useFoodDisplay } from '../domain/food/hooks/useFoodDisplay';
import { useSubscription } from '../domain/subscription/SubscriptionContext';
import { useTrendsRefresh } from './hooks/useTrendsRefresh';

/** The Trends tab: a range picker over one card per thing being tracked. */
export default function TrendsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<TrendRange>(TrendRange.Month);
  const { settings } = useSettings();
  // Calorie figures follow "show calorie counts" here as on every food screen.
  const { showCalories, showMacros } = useFoodDisplay();
  const { unlocked: plus } = useSubscription();
  const todayKey = useDayKey();
  const { refreshControl, refreshKey } = useTrendsRefresh();

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <TabHeader eyebrow={monthName(todayKey)} title={t('trends.title')} />

      <ScrollView
        refreshControl={refreshControl}
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: space.lg,
        }}
      >
        <SegmentedControl
          options={TrendRanges.ALL}
          label={TrendRanges.tab}
          value={range}
          onChange={setRange}
          style={s.seg}
        />

        <StepsTrendCard range={range} />
        {/* weight: gone when weight isn't tracked */}
        {settings.trackWeight ? <WeightTrendCard range={range} /> : null}
        {/* nutrition: gone when neither calories nor macros are shown */}
        {showCalories || showMacros ? (
          <CaloriesTrendCard range={range} refreshKey={refreshKey} />
        ) : null}
        {plus &&
        settings.adaptTarget &&
        showCalories &&
        settings.trackWeight ? (
          <EnergyTrendCard refreshKey={refreshKey} />
        ) : null}
        {settings.trackMovement ? (
          <MovementTrendCard range={range} refreshKey={refreshKey} />
        ) : null}
        {settings.trackWater ? (
          <WaterTrendCard range={range} refreshKey={refreshKey} />
        ) : null}
        {settings.trackMood ? <MoodTrendCard range={range} /> : null}
        {settings.trackDigestion ? (
          <DigestionTrendCard range={range} refreshKey={refreshKey} />
        ) : null}
        {settings.trackSleep ? <SleepTrendCard range={range} /> : null}
        {settings.trackNotes ? <NotesTrendCard range={range} /> : null}

        <ConsistencyCard range={range} />

        <FootNote>
          {settings.trackWeight
            ? t('trends.noiseWithWeight')
            : t('trends.noise')}
        </FootNote>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  seg: {
    marginVertical: space.md,
  },
});
