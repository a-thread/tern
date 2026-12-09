import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { ProgressBar } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { type FoodEntry, fiberTotal } from '@/domain/food/models/foodEntry';
import { fiberOfMinimum, fiberText } from '@/domain/food/models/fiberText';
import { MINIMUM_MARK, minimumFill } from '@/domain/food/models/intakeZone';
import { t } from '@shared/i18n/i18n';

/** Fiber as a fourth macro: a minimum gets protein's minimum bar; without one it's just the grams. */
export function FiberRow({ entries }: { entries: FoodEntry[] }) {
  const { colors } = useTheme();
  const s = useStyles();
  const { fiberMinimum } = useSettings().settings;
  const total = fiberTotal(entries);

  return (
    <View style={{ marginTop: space.sm }}>
      <View style={s.top}>
        <Text style={s.label}>
          {t('shared.intakeBars.fiber')}
          {fiberMinimum !== null ? t('shared.intakeBars.min') : ''}
        </Text>
        <Text style={s.sub}>
          {fiberMinimum !== null
            ? fiberOfMinimum(total, fiberMinimum)
            : fiberText(total)}
        </Text>
      </View>
      {fiberMinimum !== null ? (
        <View>
          <ProgressBar
            value={minimumFill(total.grams, fiberMinimum)}
            color={colors.aurora}
            height={5}
          />
          <View style={[s.mark, { left: `${MINIMUM_MARK * 100}%` }]} />
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    label: { fontFamily: font.body, fontSize: 12.5, color: colors.ink },
    sub: typography.caption,
    mark: {
      position: 'absolute',
      top: -3,
      width: 2,
      height: 11,
      borderRadius: 1,
      backgroundColor: colors.ink2,
    },
  }),
);
