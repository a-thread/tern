import React, { memo } from 'react';

import { t } from '@shared/i18n/i18n';
import { FootNote } from '@shared/components/ui';
import type { TrendRange } from '@shared/models/trendRange';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { StepsTrendCard } from '../StepsTrendCard/StepsTrendCard';
import { WeightTrendCard } from '../WeightTrendCard/WeightTrendCard';
import { CaloriesTrendCard } from '../CaloriesTrendCard/CaloriesTrendCard';
import { EnergyTrendCard } from '../EnergyTrendCard/EnergyTrendCard';
import { MovementTrendCard } from '../MovementTrendCard/MovementTrendCard';
import WaterTrendCard from '../WaterTrendCard/WaterTrendCard';
import MoodTrendCard from '../MoodTrendCard/MoodTrendCard';
import { DigestionTrendCard } from '../DigestionTrendCard/DigestionTrendCard';
import { SleepTrendCard } from '../SleepTrendCard/SleepTrendCard';
import NotesTrendCard from '../NotesTrendCard/NotesTrendCard';
import { ConsistencyCard } from '../ConsistencyCard/ConsistencyCard';

/** Memoized so the screen can answer a tap on the range without redrawing every card first. */
export const TrendCards = memo(function TrendCards({
  range,
  refreshKey,
}: {
  range: TrendRange;
  refreshKey: number;
}) {
  const { settings } = useSettings();
  // Calorie figures follow "show calorie counts" here as on every food screen.
  const { showCalories, showMacros } = useFoodDisplay();
  const { unlocked: plus } = useSubscription();

  return (
    <>
      <StepsTrendCard range={range} />
      {settings.trackWeight ? <WeightTrendCard range={range} /> : null}
      {showCalories || showMacros ? (
        <CaloriesTrendCard range={range} refreshKey={refreshKey} />
      ) : null}
      {plus && settings.adaptTarget && showCalories && settings.trackWeight ? (
        <EnergyTrendCard range={range} refreshKey={refreshKey} />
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
        {settings.trackWeight ? t('trends.noiseWithWeight') : t('trends.noise')}
      </FootNote>
    </>
  );
});
