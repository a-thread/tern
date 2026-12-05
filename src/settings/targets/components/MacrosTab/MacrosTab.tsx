import React from 'react';

import { Group, GroupLabel, ToggleRow } from '@shared/components/ui';
import { MacroSplitPicker } from '@shared/components/MacroSplitPicker/MacroSplitPicker';
import { useSettings } from '@/domain/settings/SettingsContext';
import { t } from '@shared/i18n/i18n';

/** The Macros tab of Targets: pick a preset split or set your own, and how protein is shown. */
export function MacrosTab() {
  const { settings, updateSettings } = useSettings();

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
    </>
  );
}
