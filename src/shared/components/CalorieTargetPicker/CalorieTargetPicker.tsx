import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '../../theme';
import { themedStyles } from '../../theme/useTheme';
import { useSliderValue } from '../../hooks/useSliderValue';
import { useSettings } from '@/domain/settings/SettingsContext';
import { CalorieTarget } from '@/domain/food/models/calorieTarget';
import { rescaleMacros } from '@/domain/food/models/macroSplit';
import { t } from '../../i18n/i18n';
import { formatNumber } from '../../i18n/formatNumber';

/** Macro grams move with it so the split holds. */
export function CalorieTargetPicker() {
  const s = useStyles();
  const { settings, updateSettings } = useSettings();

  const setCalories = (calorieTarget: number) =>
    updateSettings({
      calorieTarget,
      macroTargets: rescaleMacros(
        settings.macroTargets,
        settings.calorieTarget,
        calorieTarget,
      ),
    });

  const slider = useSliderValue({
    value: settings.calorieTarget,
    min: CalorieTarget.MIN,
    max: CalorieTarget.MAX,
    step: CalorieTarget.STEP,
    onCommit: setCalories,
  });

  return (
    <>
      <View style={s.display}>
        <Text style={s.num}>{formatNumber(slider.shown)}</Text>
        <Text style={s.unit}>
          {t('shared.calorieTargetPicker.caloriesPerDay')}
        </Text>
      </View>

      <View style={s.chips}>
        {CalorieTarget.CHIPS.map((c) => (
          <Pressable
            key={c.label}
            style={s.chip}
            onPress={() =>
              setCalories(
                CalorieTarget.clamp(settings.calorieTarget * c.factor),
              )
            }
            accessibilityRole='button'
          >
            <Text style={s.chipText}>{c.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={s.slider} onLayout={slider.onLayout} {...slider.panHandlers}>
        <View style={[s.sliderFill, { width: `${slider.fillPct}%` }]} />
        <View style={[s.sliderKnob, { left: `${slider.fillPct}%` }]} />
      </View>
      <View style={s.sliderEnds}>
        <Text style={s.sliderEndText}>{formatNumber(CalorieTarget.MIN)}</Text>
        <Text style={s.sliderEndText}>{formatNumber(CalorieTarget.MAX)}</Text>
      </View>
    </>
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
      marginTop: space.xs,
    },
    chips: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: space.sm,
      marginBottom: space.md,
    },
    chip: {
      backgroundColor: colors.card,
      borderRadius: radius.pill,
      paddingHorizontal: 14,
      paddingVertical: 6,
    },
    chipText: { fontFamily: font.medium, fontSize: 12.5, color: colors.ink2 },
    slider: { height: 24, justifyContent: 'center', marginHorizontal: 6 },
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
      backgroundColor: colors.knob,
      borderWidth: 2.5,
      borderColor: colors.coral,
    },
    sliderEnds: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      marginTop: space.xs,
    },
    sliderEndText: typography.tick,
  }),
);
