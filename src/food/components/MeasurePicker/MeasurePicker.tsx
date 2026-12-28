import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, Stepper } from '@shared/components/ui';
import { Units } from '@shared/utils/units';
import { countText, typedServings } from '@/domain/food/models/servings';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { isVolumeUnit, VolumeUnit } from '@/domain/food/models/volume';
import {
  isWeightUnit,
  weightNote,
  WeightUnit,
} from '@/domain/food/models/weight';
import {
  amountText,
  GramSteps,
  isTypedUnit,
  measureGrams,
  sentence,
  stepMeasure,
  switchUnit,
  typedAmount,
  type Measure,
} from '@/domain/food/models/measure';
import { portionText } from '@/domain/food/models/portionText';
import { t } from '@shared/i18n/i18n';

/** A unit an amount is typed in, besides grams. */
type TypedUnit = WeightUnit | VolumeUnit;
// null is grams.
type TypedChoice = null | TypedUnit;

const asTypedUnit = (unit: string | null): TypedUnit | null =>
  isWeightUnit(unit) || isVolumeUnit(unit) ? unit : null;

class MeasureUnits {
  static readonly TYPED_LABEL: Record<TypedUnit, string> = {
    [VolumeUnit.Ml]: t('food.measurePicker.amountInMillilitres'),
    [VolumeUnit.FlOz]: t('food.measurePicker.amountInFluidOunces'),
    [WeightUnit.Oz]: t('food.measurePicker.amountInOunces'),
    [WeightUnit.Lb]: t('food.measurePicker.amountInPounds'),
  };
  static readonly GRAMS_LABEL = t('food.measurePicker.amountInGrams');
  static readonly GRAMS_NAME = t('food.measurePicker.grams');
  static readonly UNIT_NAME: Record<TypedUnit, string> = {
    [WeightUnit.Oz]: t('food.measurePicker.ounces'),
    [WeightUnit.Lb]: t('food.measurePicker.pounds'),
    [VolumeUnit.Ml]: t('food.measurePicker.millilitres'),
    [VolumeUnit.FlOz]: t('food.measurePicker.fluidOunces'),
  };
  // The order weights and volumes are offered in: the user's own system first.
  static readonly WEIGHT_ORDER: Record<Units, TypedChoice[]> = {
    [Units.Imperial]: [WeightUnit.Oz, WeightUnit.Lb, null],
    [Units.Metric]: [null, WeightUnit.Oz, WeightUnit.Lb],
  };
  static readonly VOLUME_ORDER: Record<Units, TypedChoice[]> = {
    [Units.Imperial]: [VolumeUnit.FlOz, VolumeUnit.Ml],
    [Units.Metric]: [VolumeUnit.Ml, VolumeUnit.FlOz],
  };
}

/** Switching unit keeps the weight. Quantity 0 means a typed amount isn't usable yet. */
export function MeasurePicker({
  measure,
  onChange,
}: {
  measure: Measure;
  onChange: (next: Measure) => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { units } = useUnits();
  const [typed, setTyped] = useState(countText(measure.quantity));
  // What is being typed into the stepper for a counted size; null shows the amount itself.
  const [typedCountText, setTypedCountText] = useState<string | null>(null);

  const counted = !isTypedUnit(measure.unit);
  const typedUnit = counted ? null : measure.unit;
  const typedIn = asTypedUnit(typedUnit);

  // Every unit in one list: the food's sizes, then weights, then volumes it offers.
  const has = (unit: TypedChoice) =>
    unit === null || measure.portions.some((p) => p.label === unit);
  const unitList: (string | null)[] = [
    ...measure.portions
      .filter((p) => !isTypedUnit(p.label))
      .map((p) => p.label),
    ...[
      ...MeasureUnits.WEIGHT_ORDER[units],
      ...MeasureUnits.VOLUME_ORDER[units],
    ].filter(has),
  ];

  const chooseUnit = (unit: string | null) => {
    const next = switchUnit(measure, unit);
    setTypedCountText(null);
    if (isTypedUnit(next.unit)) setTyped(countText(next.quantity));
    onChange(next);
  };

  // "1.5 packets · 1.9 oz": the amount, and what it weighs in the person's units unless it's typed in them.
  const weight = weightNote(
    measureGrams(measure),
    units,
    counted ? undefined : typedUnit,
  );
  const note = measure.quantity > 0 ? [amountText(measure), weight] : [];

  return (
    <Group>
      <View style={s.units}>
        <View
          style={s.list}
          accessibilityRole='radiogroup'
          accessibilityLabel={t('food.measurePicker.unit')}
        >
          {unitList.map((unit) => {
            const on = measure.unit === unit;
            const typed = asTypedUnit(unit);
            let typedName = null;
            if (unit === null) typedName = MeasureUnits.GRAMS_NAME;
            else if (typed) typedName = MeasureUnits.UNIT_NAME[typed];
            const portionName = sentence(portionText(unit ?? '', 1));
            return (
              <Pressable
                key={unit ?? 'g'}
                onPress={() => chooseUnit(unit)}
                hitSlop={4}
                style={[s.option, on && s.optionOn]}
                accessibilityRole='radio'
                accessibilityLabel={typedName ?? portionName}
                accessibilityState={{ selected: on, checked: on }}
              >
                <Text style={[s.optionText, on && s.optionTextOn]}>
                  {typedName ? (unit ?? 'g') : portionName}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.rowTitle}>{t('food.measurePicker.howMuch')}</Text>
          {note.length ? (
            <Text style={s.caption}>{note.filter(Boolean).join(' · ')}</Text>
          ) : null}
        </View>
        {counted ? (
          <Stepper
            value={typedCountText ?? countText(measure.quantity)}
            onDecrement={() => {
              setTypedCountText(null);
              onChange(stepMeasure(measure, -1));
            }}
            onIncrement={() => {
              setTypedCountText(null);
              onChange(stepMeasure(measure, 1));
            }}
            decrementLabel={t('shared.action.less')}
            incrementLabel={t('shared.action.more')}
            onChangeValue={(v) => {
              const text = v.replace(/[^0-9.,]/g, '');
              setTypedCountText(text);
              // Until it is a number, the last count stays (and shows again on leaving the field).
              const n = typedServings(text);
              if (n !== null) onChange({ ...measure, quantity: n });
            }}
            onEndEditing={() => setTypedCountText(null)}
            valueLabel={t('food.measurePicker.howManyIn', {
              pluralize: portionText(measure.unit ?? '', 2),
            })}
            valueMinWidth={44}
          />
        ) : (
          <View style={s.typed}>
            <TextInput
              value={typed}
              onChangeText={(v) => {
                const text = v.replace(/[^0-9.,]/g, '');
                setTyped(text);
                onChange(typedAmount(measure, text));
              }}
              keyboardType='decimal-pad'
              selectTextOnFocus
              maxLength={6}
              placeholder={String(GramSteps.STEP * 10)}
              placeholderTextColor={colors.ink3}
              accessibilityLabel={
                typedIn
                  ? MeasureUnits.TYPED_LABEL[typedIn]
                  : MeasureUnits.GRAMS_LABEL
              }
              style={s.input}
            />
            <Text style={s.rowTitle}>{typedUnit ?? 'g'}</Text>
          </View>
        )}
      </View>
    </Group>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    // In line with the rows below (13 = space.md + 1).
    units: { paddingHorizontal: space.md + 1, paddingVertical: space.md },
    caption: typography.caption,
    list: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs + 2 },
    option: {
      minWidth: 40,
      alignItems: 'center',
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: radius.sm,
      backgroundColor: colors.doveTint,
    },
    optionOn: { backgroundColor: colors.ink },
    optionText: { fontFamily: font.medium, fontSize: 12.5, color: colors.ink2 },
    optionTextOn: { color: colors.paper },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
      gap: 8,
    },
    rowTitle: typography.rowTitle,
    typed: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
    input: {
      minWidth: 60,
      fontFamily: font.body,
      fontSize: 13.5,
      color: colors.ink2,
      padding: 0,
      textAlign: 'right',
    },
  }),
);
