import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles, useTheme } from '../../theme/useTheme';
import { FootNote, Group, GroupLabel } from '../ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import {
  macrosFromPercents,
  matchPreset,
  percentsFromMacros,
  MacroSplits,
  type MacroSplit,
} from '@/domain/food/models/macroSplit';
import { CustomSplitSheet } from './components/CustomSplitSheet/CustomSplitSheet';
import { Radio } from './components/Radio/Radio';
import { SplitDetail } from './components/SplitDetail/SplitDetail';
import { t } from '../../i18n/i18n';
import { formatNumber } from '../../i18n/formatNumber';
import { space } from '../../theme';

export function MacroSplitPicker() {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const [editing, setEditing] = useState(false);

  const split = percentsFromMacros(settings.macroTargets);
  const selected = matchPreset(split);

  const applySplit = (next: MacroSplit) =>
    updateSettings({
      macroTargets: macrosFromPercents(settings.calorieTarget, next),
    });

  return (
    <>
      <GroupLabel>{t('shared.macroSplitPicker.macroSplit')}</GroupLabel>
      <Group>
        {MacroSplits.PRESETS.map((p) => {
          const on = selected?.key === p.key;
          return (
            <Pressable
              key={p.key}
              style={s.presetRow}
              android_ripple={{ color: colors.doveTint }}
              onPress={() => applySplit(p.split)}
              accessibilityRole='radio'
              accessibilityState={{ selected: on }}
            >
              <Radio on={on} />
              <View style={{ flex: 1 }}>
                <Text style={s.rowTitle}>{p.name}</Text>
                <Text style={s.rowSub}>{p.sub}</Text>
                {on ? <SplitDetail split={split} /> : null}
              </View>
            </Pressable>
          );
        })}
        <Pressable
          style={s.presetRow}
          android_ripple={{ color: colors.doveTint }}
          onPress={() => setEditing(true)}
          accessibilityRole='radio'
          accessibilityState={{ selected: !selected }}
        >
          <Radio on={!selected} />
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>
              {t('shared.macroSplitPicker.custom')}
            </Text>
            <Text style={s.rowSub}>
              {t('shared.macroSplitPicker.setYourOwnSplit')}
            </Text>
            {!selected ? <SplitDetail split={split} /> : null}
          </View>
        </Pressable>
      </Group>
      {/* Gram targets come from the split and a day's calories, even while calories aren't tracked. */}
      {settings.trackCalories ? null : (
        <FootNote>
          {t('shared.macroSplitPicker.gramTargetsAssumeAbout', {
            calorieTarget: formatNumber(settings.calorieTarget),
            protein: settings.macroTargets.protein,
            carbs: settings.macroTargets.carbs,
            fat: settings.macroTargets.fat,
          })}
        </FootNote>
      )}

      <CustomSplitSheet visible={editing} onClose={() => setEditing(false)} />
    </>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    presetRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: space.md,
      paddingHorizontal: 13,
      paddingVertical: space.md,
    },
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2 },
  }),
);
