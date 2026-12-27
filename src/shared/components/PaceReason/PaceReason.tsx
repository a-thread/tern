import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useUnits } from '@/domain/settings/hooks/useUnits';
import { PaceTrend, type PaceGap } from '@/domain/food/models/targetAdvice';
import { t } from '@shared/i18n/i18n';

/** Why a suggested target differs: the pace now, beside the pace the aim is for. */
export function PaceReason({
  gap,
  style,
}: {
  gap: PaceGap | null;
  style?: StyleProp<TextStyle>;
}) {
  const { formatGoal } = useUnits();
  if (!gap) return null;
  const amount = formatGoal(Math.abs(gap.actualLb));
  const aimAmount = formatGoal(Math.abs(gap.aimLb));
  // Rounding can print a real gap as the same pace twice.
  if (gap.trend === gap.aimTrend && amount === aimAmount) return null;
  const now = {
    [PaceTrend.Losing]: t('shared.paceReason.losing', { amount }),
    [PaceTrend.Steady]: t('shared.paceReason.steady'),
    [PaceTrend.Gaining]: t('shared.paceReason.gaining', { amount }),
  }[gap.trend];
  const aim = {
    [PaceTrend.Losing]: t('shared.paceReason.aimLose', { amount: aimAmount }),
    [PaceTrend.Steady]: t('shared.paceReason.aimSteady'),
    [PaceTrend.Gaining]: t('shared.paceReason.aimGain', { amount: aimAmount }),
  }[gap.aimTrend];

  return (
    <Text style={style}>
      {now} {aim}
    </Text>
  );
}
