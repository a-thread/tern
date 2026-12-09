import React from 'react';

import {
  Divider,
  Group,
  GroupLabel,
  Stepper,
  ToggleRow,
} from '@shared/components/ui';
import { MacroSplitPicker } from '@shared/components/MacroSplitPicker/MacroSplitPicker';
import { useSettings } from '@/domain/settings/SettingsContext';
import { clampFiberMinimum } from '@/domain/settings/models/fiberMinimum';
import { SettingsSubRow } from '@/settings/components/SettingsSubRow/SettingsSubRow';
import { t } from '@shared/i18n/i18n';

/** The Macros tab of Targets: the split, how protein is shown, and fiber as a fourth macro. */
export function MacrosTab() {
  const { settings, updateSettings } = useSettings();
  const { trackFiber, fiberMinimum } = settings;
  const stepMinimum = (by: number) =>
    updateSettings({ fiberMinimum: clampFiberMinimum(fiberMinimum + by) });

  return (
    <>
      <MacroSplitPicker />

      {settings.showIntakeBars ? (
        <>
          <GroupLabel>{t('settings.macrosTab.intakeBars')}</GroupLabel>
          <Group>
            <ToggleRow
              title={t('settings.macrosTab.proteinAsAMinimum')}
              sub={t('settings.macrosTab.somethingToReachNot')}
              on={settings.proteinAsMinimum}
              onToggle={(v) => updateSettings({ proteinAsMinimum: v })}
            />
          </Group>
        </>
      ) : null}

      <GroupLabel>{t('settings.macrosTab.fiber')}</GroupLabel>
      <Group>
        <ToggleRow
          title={t('settings.macrosTab.includeFiber')}
          sub={t('settings.macrosTab.gramsTowardAMinimum')}
          on={trackFiber}
          onToggle={(v) => updateSettings({ trackFiber: v })}
        />
        {trackFiber ? (
          <>
            <Divider />
            <SettingsSubRow label={t('settings.macrosTab.dailyMinimum')}>
              <Stepper
                value={t('settings.macrosTab.grams', { grams: fiberMinimum })}
                onDecrement={() => stepMinimum(-1)}
                onIncrement={() => stepMinimum(1)}
                decrementLabel={t('settings.macrosTab.lowerTheMinimum')}
                incrementLabel={t('settings.macrosTab.raiseTheMinimum')}
                valueMinWidth={60}
              />
            </SettingsSubRow>
          </>
        ) : null}
      </Group>
    </>
  );
}
