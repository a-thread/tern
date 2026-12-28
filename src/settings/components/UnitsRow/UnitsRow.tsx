import React from 'react';

import { PillToggle } from '../PillToggle/PillToggle';
import { Row } from '@shared/components/ui';
import { Units } from '@shared/utils/units';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { t } from '@shared/i18n/i18n';

const UNITS: readonly Units[] = [Units.Imperial, Units.Metric];

/** Pounds or kilograms (and the volume units that go with them), for display only. */
export function UnitsRow({ icon }: { icon?: React.ReactNode } = {}) {
  const { updateSettings } = useSettings();
  const { units } = useUnits();
  return (
    <Row
      title={t('settings.unitsRow.units')}
      icon={icon}
      right={
        <PillToggle
          options={UNITS}
          value={units}
          onChange={(u) => updateSettings({ units: u })}
          label={(u) => (u === Units.Imperial ? 'lb' : 'kg')}
        />
      }
    />
  );
}
