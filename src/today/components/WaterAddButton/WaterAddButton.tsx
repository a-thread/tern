import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, type HostInstance } from 'react-native';

import { font, radius } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useDrinkCelebration } from '@shared/hooks/useDrinkCelebration';
import { useUnits } from '@/domain/settings/hooks/useUnits';
import { useWater } from '@/domain/water/WaterContext';
import { t } from '@shared/i18n/i18n';

/** Water's quick add in "Left to do": it splashes when it logs a drink. */
export function WaterAddButton() {
  const s = useStyles();
  const { totalOz, goalOz, addWater } = useWater();
  const { formatVolume, quickWaterOz } = useUnits();
  const celebrate = useDrinkCelebration();
  const buttonRef = useRef<HostInstance>(null);
  const oz = quickWaterOz[0];

  // The splash is drawn on Today's splash layer, so it outlives this row when the goal drink moves water to the done list.
  const add = () => {
    const wasShort = totalOz < goalOz;
    if (addWater(oz))
      celebrate(wasShort && totalOz + oz >= goalOz, buttonRef.current);
  };

  return (
    // Only the button logs a drink; tapping the row opens the water sheet, so a stray tap can't log one.
    <Pressable
      ref={buttonRef}
      onPress={add}
      hitSlop={8}
      style={({ pressed }) => [s.addBtn, pressed && s.addBtnPressed]}
      accessibilityRole='button'
      accessibilityLabel={t('today.waterTodoRow.addOfWater', {
        volume: formatVolume(oz),
      })}
    >
      <Text style={s.addText}>{`+${formatVolume(oz)}`}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    addText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    addBtn: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    addBtnPressed: { transform: [{ scale: 0.92 }], opacity: 0.8 },
  }),
);
