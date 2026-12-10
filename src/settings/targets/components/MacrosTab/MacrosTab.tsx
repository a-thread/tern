import React from 'react';

import {
  Divider,
  FootNote,
  Group,
  GroupLabel,
  Row,
  Stepper,
  ToggleRow,
} from '@shared/components/ui';
import { MacroSplitPicker } from '@shared/components/MacroSplitPicker/MacroSplitPicker';
import { useSettings } from '@/domain/settings/SettingsContext';
import {
  clampFiberMinimum,
  FiberMinimum,
  fiberMinimumFor,
  FiberMinimumSource,
  fiberMinimumSource,
} from '@/domain/settings/models/fiberMinimum';
import { SettingsSubRow } from '@/settings/components/SettingsSubRow/SettingsSubRow';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

/** The Macros tab of Targets: the split, how protein is shown, and fiber as a fourth macro. */
export function MacrosTab() {
  const { settings, updateSettings } = useSettings();
  const { trackFiber } = settings;
  // Stepping sets the minimum by hand; until then it follows the calorie target.
  const fiberMinimum = fiberMinimumFor(settings);
  const source = fiberMinimumSource(settings);
  const guideline = {
    grams: formatNumber(FiberMinimum.G_PER_1000_KCAL),
    calories: formatNumber(1000),
  };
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
                value={t('settings.macrosTab.grams', {
                  grams: formatNumber(fiberMinimum),
                })}
                onDecrement={() => stepMinimum(-1)}
                onIncrement={() => stepMinimum(1)}
                decrementLabel={t('settings.macrosTab.lowerTheMinimum')}
                incrementLabel={t('settings.macrosTab.raiseTheMinimum')}
                valueMinWidth={60}
              />
            </SettingsSubRow>
            {source === FiberMinimumSource.ByHand ? (
              <>
                <Divider />
                <Row
                  title={
                    settings.trackCalories
                      ? t('settings.macrosTab.followMyCalorieTarget')
                      : t('settings.macrosTab.useTheGuideline')
                  }
                  onPress={() => updateSettings({ fiberMinimum: null })}
                />
              </>
            ) : null}
          </>
        ) : null}
      </Group>
      {trackFiber && source === FiberMinimumSource.CalorieTarget ? (
        <FootNote>
          {t('settings.macrosTab.fromYourCalorieTarget', guideline)}
        </FootNote>
      ) : null}
      {trackFiber && source === FiberMinimumSource.Guideline ? (
        // Calories aren't tracked here, so the note doesn't point at a target they can't see.
        <FootNote>
          {t('settings.macrosTab.fromTheGuideline', {
            ...guideline,
            target: formatNumber(settings.calorieTarget),
          })}
        </FootNote>
      ) : null}
    </>
  );
}
