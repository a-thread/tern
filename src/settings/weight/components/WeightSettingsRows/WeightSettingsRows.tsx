import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Divider, Row, Stepper, ToggleRow } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useWeight } from '@/domain/weight/WeightContext';
import { Units } from '@shared/utils/units';
import { t } from '@shared/i18n/i18n';

export function WeightSettingsRows() {
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const { units, toDisplay, fromDisplay, formatGoal } = useUnits();
  const { weightEntries } = useWeight();

  // A new goal starts at the latest weigh-in, so it suggests no direction.
  const startGoal = () =>
    updateSettings({ weightGoalLb: Math.round(weightEntries[0]?.lb ?? 150) });

  // Whole pounds, or half kilograms, in whichever unit is showing.
  const stepGoal = (dir: 1 | -1) => {
    if (settings.weightGoalLb === null) return;
    const shown = toDisplay(settings.weightGoalLb);
    const next =
      units === Units.Imperial
        ? Math.round(shown) + dir
        : Math.round(shown * 2) / 2 + dir * 0.5;
    updateSettings({ weightGoalLb: fromDisplay(next) });
  };

  return (
    <>
      <ToggleRow
        title={t('settings.weightSettingsRows.trackWeight')}
        sub={t('settings.weightSettingsRows.todayAsksYouTo')}
        on={settings.trackWeight}
        onToggle={(v) => updateSettings({ trackWeight: v })}
      />
      {settings.trackWeight ? <Divider /> : null}
      {settings.trackWeight ? (
        <Row
          title={t('settings.weightSettingsRows.goalWeight')}
          sub={
            settings.weightGoalLb === null
              ? t('settings.weightSettingsRows.optionalNoGoalLine')
              : t('settings.weightSettingsRows.shownAsALine')
          }
          right={
            settings.weightGoalLb === null ? (
              <Pressable
                onPress={startGoal}
                hitSlop={8}
                accessibilityRole='button'
              >
                <Text style={s.link}>
                  {t('settings.weightSettingsRows.setAGoal')}
                </Text>
              </Pressable>
            ) : (
              <>
                <Stepper
                  value={formatGoal(settings.weightGoalLb)}
                  onDecrement={() => stepGoal(-1)}
                  onIncrement={() => stepGoal(1)}
                  decrementLabel={t(
                    'settings.weightSettingsRows.lowerGoalWeight',
                  )}
                  incrementLabel={t(
                    'settings.weightSettingsRows.raiseGoalWeight',
                  )}
                  valueMinWidth={52}
                />
                <Pressable
                  onPress={() => updateSettings({ weightGoalLb: null })}
                  hitSlop={8}
                  accessibilityRole='button'
                  accessibilityLabel={t(
                    'settings.weightSettingsRows.removeGoalWeight',
                  )}
                >
                  <Text style={s.link}>{t('shared.action.remove')}</Text>
                </Pressable>
              </>
            )
          }
        />
      ) : null}
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    link: { fontFamily: font.medium, fontSize: 13, color: colors.coral },
  }),
);
