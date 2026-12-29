import React from 'react';

import { Stepper } from '@shared/components/ui';
import { SettingsSubRow } from '../SettingsSubRow/SettingsSubRow';
import { t } from '@shared/i18n/i18n';

export default function TimeStepperRow({
  label,
  value,
  onStep,
  nested = true,
}: {
  label: string;
  value: string;
  onStep: (direction: 1 | -1) => void;
  nested?: boolean;
}) {
  return (
    <SettingsSubRow label={label} nested={nested}>
      <Stepper
        value={value}
        onDecrement={() => onStep(-1)}
        onIncrement={() => onStep(1)}
        decrementLabel={t('settings.timeStepperRow.earlier', { label })}
        incrementLabel={t('settings.timeStepperRow.later', { label })}
        valueMinWidth={78}
      />
    </SettingsSubRow>
  );
}
