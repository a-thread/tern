import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { ProgressBar } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { fiberMinimumFor } from '@/domain/settings/models/fiberMinimum';
import { type FoodEntry, fiberTotal } from '@/domain/food/models/foodEntry';
import { fiberOfMinimum } from '@/domain/food/models/fiberText';
import { MINIMUM_MARK, minimumFill } from '@/domain/food/models/intakeZone';
import { t } from '@shared/i18n/i18n';

/** Fiber as a fourth macro, with protein's minimum bar: something to reach, never a limit. */
export function FiberRow({ entries }: { entries: FoodEntry[] }) {
  const { colors } = useTheme();
  const s = useStyles();
  const fiberMinimum = fiberMinimumFor(useSettings().settings);
  const total = fiberTotal(entries);

  return (
    <View style={{ marginTop: space.sm }}>
      <View style={s.top}>
        <Text style={s.label}>
          {t('shared.intakeBars.fiber')}
          {t('shared.intakeBars.min')}
        </Text>
        <Text style={s.sub}>{fiberOfMinimum(total, fiberMinimum)}</Text>
      </View>
      <View>
        <ProgressBar
          value={minimumFill(total.grams, fiberMinimum)}
          color={colors.aurora}
          height={5}
        />
        <View style={[s.mark, { left: `${MINIMUM_MARK * 100}%` }]} />
      </View>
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
