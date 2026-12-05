import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useSliderValue } from '@shared/hooks/useSliderValue';
import { useSettings } from '@/domain/settings/SettingsContext';
import { StepGoal } from '@/domain/settings/models/stepGoalHistory';
import { t } from '../../i18n/i18n';
import { formatNumber } from '../../i18n/formatNumber';

/** One tap to a common goal, under the slider. */
const PRESETS = [4800, 6000, 8000, 10000];

export function StepGoalSlider() {
  const s = useStyles();
  const { settings, updateSettings } = useSettings();

  const setGoal = (v: number) =>
    updateSettings({
      stepGoal:
        Math.round(Math.min(Math.max(v, StepGoal.MIN), StepGoal.MAX) / 100) *
        100,
    });

  const slider = useSliderValue({
    value: settings.stepGoal,
    min: StepGoal.MIN,
    max: StepGoal.MAX,
    step: 100,
    onCommit: (stepGoal) => updateSettings({ stepGoal }),
  });

  return (
    <View>
      <View style={s.display}>
        <Text style={s.num}>{formatNumber(slider.shown)}</Text>
        <Text style={s.unit}>{t('shared.stepGoalSlider.stepsPerDay')}</Text>
      </View>

      <View
        style={s.slider}
        onLayout={slider.onLayout}
        accessible
        accessibilityRole='adjustable'
        accessibilityLabel={t('shared.stepGoalSlider.dailyStepGoal')}
        accessibilityValue={{
          text: t('shared.stepGoalSlider.steps', {
            shown: formatNumber(slider.shown),
          }),
        }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) =>
          setGoal(
            settings.stepGoal +
              (e.nativeEvent.actionName === 'increment' ? 500 : -500),
          )
        }
        {...slider.panHandlers}
      >
        <View style={[s.sliderFill, { width: `${slider.fillPct}%` }]} />
        <View style={[s.sliderKnob, { left: `${slider.fillPct}%` }]} />
      </View>
      <View style={s.sliderEnds}>
        <Text style={s.sliderEndText}>{formatNumber(StepGoal.MIN)}</Text>
        <Text style={s.sliderEndText}>{formatNumber(StepGoal.MAX)}</Text>
      </View>

      <View style={s.presetRow}>
        {PRESETS.map((p) => (
          <Text
            key={p}
            onPress={() => setGoal(p)}
            style={[s.preset, slider.shown === p && s.presetSel]}
            accessibilityRole='button'
            accessibilityLabel={t('shared.stepGoalSlider.steps2', {
              steps: formatNumber(p),
            })}
            accessibilityState={{ selected: slider.shown === p }}
          >
            {formatNumber(p)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    display: { alignItems: 'center', paddingVertical: 18 },
    num: {
      fontFamily: font.displayMedium,
      fontSize: 42,
      color: colors.ink,
      lineHeight: 46,
    },
    unit: {
      fontFamily: font.body,
      fontSize: 13,
      color: colors.ink2,
      marginTop: 4,
    },
    slider: {
      height: 24,
      justifyContent: 'center',
      marginHorizontal: 6,
      marginTop: 10,
    },
    sliderFill: {
      position: 'absolute',
      left: 0,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.coralFill,
    },
    sliderKnob: {
      position: 'absolute',
      width: 22,
      height: 22,
      marginLeft: -11,
      borderRadius: 11,
      backgroundColor: '#fff',
      borderWidth: 2.5,
      borderColor: colors.coral,
    },
    sliderEnds: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      marginTop: 4,
    },
    sliderEndText: typography.tick,
    presetRow: { flexDirection: 'row', gap: 7, marginTop: 14 },
    preset: {
      flex: 1,
      textAlign: 'center',
      fontFamily: font.body,
      fontSize: 12,
      paddingVertical: 9,
      borderRadius: 10,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.card,
      color: colors.ink2,
      overflow: 'hidden',
    },
    presetSel: {
      borderColor: colors.coral,
      backgroundColor: colors.coralTint,
      color: colors.ink,
      fontFamily: font.bold,
    },
  }),
);
