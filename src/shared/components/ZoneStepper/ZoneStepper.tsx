import React from 'react';

import { Stepper } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { nudgeZone } from '@/domain/food/models/intakeZone';
import { type CalorieZone } from '@/domain/settings/models/calorieZone';
import { t } from '../../i18n/i18n';
import { formatNumber } from '../../i18n/formatNumber';

/** One end of the calorie zone, stepped in tens; the zone keeps its minimum gap. */
export function ZoneStepper({
  end,
  zone,
}: {
  end: 'min' | 'max';
  zone: CalorieZone;
}) {
  const { updateSettings } = useSettings();
  const label =
    end === 'min'
      ? t('shared.zoneStepper.minimum')
      : t('shared.zoneStepper.maximum');
  return (
    <Stepper
      value={formatNumber(zone[end])}
      valueMinWidth={56}
      decrementLabel={t('shared.zoneStepper.lowerTheZone', { label })}
      incrementLabel={t('shared.zoneStepper.raiseTheZone', { label })}
      onDecrement={() =>
        updateSettings({ calorieZone: nudgeZone(zone, end, -1) })
      }
      onIncrement={() =>
        updateSettings({ calorieZone: nudgeZone(zone, end, 1) })
      }
    />
  );
}
