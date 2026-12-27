import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { useUnits } from '@/domain/settings/hooks/useUnits';
import { Pace, type PaceGap } from '@/domain/food/models/targetAdvice';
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
  const { actualLb, aimLb } = gap;
  const amount = formatGoal(Math.abs(actualLb));
  const aimAmount = formatGoal(Math.abs(aimLb));

  let now: string = t('shared.paceReason.steady');
  if (actualLb <= -Pace.SAME_LB)
    now = t('shared.paceReason.losing', { amount });
  else if (actualLb >= Pace.SAME_LB)
    now = t('shared.paceReason.gaining', { amount });

  let aim: string = t('shared.paceReason.aimSteady');
  if (aimLb < 0) aim = t('shared.paceReason.aimLose', { amount: aimAmount });
  else if (aimLb > 0)
    aim = t('shared.paceReason.aimGain', { amount: aimAmount });

  return (
    <Text style={style}>
      {now} {aim}
    </Text>
  );
}
