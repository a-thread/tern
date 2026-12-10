import React from 'react';

import { useTheme } from '@shared/theme/useTheme';
import { useSettings } from '@/domain/settings/SettingsContext';
import { fiberMinimumFor } from '@/domain/settings/models/fiberMinimum';
import { type FoodEntry, fiberTotal } from '@/domain/food/models/foodEntry';
import { fiberAmount } from '@/domain/food/models/fiberText';
import { minimumFill } from '@/domain/food/models/intakeZone';
import { MacroRow } from '../MacroRow/MacroRow';
import { t } from '@shared/i18n/i18n';

/** Fiber as a fourth macro, toward a minimum: something to reach, never a limit. */
export function FiberRow({ entries }: { entries: FoodEntry[] }) {
  const { colors } = useTheme();
  const minimum = fiberMinimumFor(useSettings().settings);
  const total = fiberTotal(entries);
  return (
    <MacroRow
      label={t('shared.intakeBars.fiber')}
      amount={fiberAmount(total)}
      target={minimum}
      fill={minimumFill(total.grams, minimum)}
      color={colors.aurora}
      minimum
    />
  );
}
