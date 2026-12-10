import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { ProgressBar } from '@shared/components/ui';
import { MINIMUM_MARK } from '@/domain/food/models/intakeZone';
import { formatNumber } from '@shared/i18n/formatNumber';
import { t } from '@shared/i18n/i18n';

/** One macro: its name and "10 of 119 g" over a bar. A minimum shows only as the mark on the bar. */
export function MacroRow({
  label,
  amount,
  target,
  fill,
  color,
  minimum,
}: {
  label: string;
  /** Already formatted: "10", or "6+" when the total is a floor. */
  amount: string;
  target: number;
  fill: number;
  color: string;
  minimum: boolean;
}) {
  const s = useStyles();
  return (
    <View style={{ marginTop: space.md }}>
      <View style={s.top}>
        <Text style={s.label}>{label}</Text>
        <Text style={s.amount}>
          {amount}
          <Text style={s.target}>
            {t('shared.intakeBars.ofGrams', { target: formatNumber(target) })}
          </Text>
        </Text>
      </View>
      <View>
        <ProgressBar value={fill} color={color} height={5} />
        {minimum ? (
          <View style={[s.mark, { left: `${MINIMUM_MARK * 100}%` }]} />
        ) : null}
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 6,
    },
    label: { fontFamily: font.body, fontSize: 13, color: colors.ink },
    amount: { fontFamily: font.body, fontSize: 13, color: colors.ink },
    target: typography.caption,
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
