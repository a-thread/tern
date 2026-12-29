import { useMemo } from 'react';

import {
  formatVolume,
  formatWeight,
  fromDisplayVolume,
  fromDisplayWeight,
  quickWaterOz,
  stepWaterGoal,
  toDisplayVolume,
  toDisplayWeight,
  volumeUnitLabel,
  weightUnitLabel,
} from '@shared/utils/units';
import { useSettings } from '../SettingsContext';
import { formatDecimal } from '@shared/i18n/formatNumber';

/** Weight helpers bound to the user's unit setting. Stored weight is always pounds. */
export function useUnits() {
  const { settings } = useSettings();
  const units = settings.units;
  return useMemo(
    () => ({
      units,
      weightLabel: weightUnitLabel(units),
      toDisplay: (lb: number) => toDisplayWeight(lb, units),
      fromDisplay: (value: number) => fromDisplayWeight(value, units),
      /** stored lb → "172.4 lb" / "78.2 kg" */
      formatWeight: (lb: number, digits?: number) =>
        formatWeight(lb, units, digits),
      /** A goal, without a trailing ".0": "163 lb", "74.5 kg" */
      formatGoal: (lb: number) =>
        `${formatDecimal(Number(toDisplayWeight(lb, units).toFixed(1)))} ${weightUnitLabel(units)}`,
      volumeLabel: volumeUnitLabel(units),
      toDisplayVolume: (oz: number) => toDisplayVolume(oz, units),
      fromDisplayVolume: (value: number) => fromDisplayVolume(value, units),
      formatVolume: (oz: number) => formatVolume(oz, units),
      quickWaterOz: quickWaterOz(units),
      stepWaterGoal: (oz: number, direction: 1 | -1) =>
        stepWaterGoal(oz, direction, units),
    }),
    [units],
  );
}
