import React from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { DayState } from '@shared/models/dayState';
import { LegendDot } from '../LegendDot/LegendDot';
import { DayStateLook } from '../../utils/dayStateStyle';

/** Draws from `DayStateLook.style`, like the bars and grid. */
export function DayStateLegend({
  frozen = false,
  unwell = false,
  children,
  style,
}: {
  /** A day in view was covered by a streak freeze. */
  frozen?: boolean;
  /** A day in view was marked unwell. */
  unwell?: boolean;
  /** More entries after these (the goal line, a note). */
  children?: React.ReactNode;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const dayStyle = DayStateLook.style(colors);
  const states = [
    DayState.Goal,
    DayState.Partial,
    DayState.Rest,
    ...(unwell ? [DayState.Unwell] : []),
    ...(frozen ? [DayState.Frozen] : []),
  ];
  return (
    <View style={[s.legend, style]}>
      {states.map((state) => (
        <LegendDot
          key={state}
          color={dayStyle[state].backgroundColor}
          border={dayStyle[state].borderColor}
          label={DayStateLook.label(state)}
        />
      ))}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 14,
  },
});
