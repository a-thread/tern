import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { ChartEdge } from '@shared/models/chartEdge';
import { TrendRange } from '@shared/models/trendRange';
import { formatShortDate } from '@shared/utils/date';
import { axisLetters } from './models/axisLetters';

const LETTER_WIDTH = 20;

/** When the points are, in the same words as the bar charts on Trends. */
export function DateAxis({
  days,
  range,
  width,
}: {
  days: readonly string[];
  range: TrendRange;
  width: number;
}) {
  const s = useStyles();
  if (range === TrendRange.Month) {
    return (
      <View style={[s.row, s.ends]}>
        <Text style={s.label}>{formatShortDate(days[0])}</Text>
        <Text style={s.label}>{formatShortDate(days[days.length - 1])}</Text>
      </View>
    );
  }
  return (
    <View style={s.row}>
      {/* Holds the row's height; the letters are placed under their points. */}
      <Text style={s.label}> </Text>
      {axisLetters(days, range).map((letter, i) =>
        letter ? (
          <Text
            key={days[i]}
            style={[
              s.label,
              s.letter,
              { left: ChartEdge.x(i, days.length, width) - LETTER_WIDTH / 2 },
            ]}
          >
            {letter}
          </Text>
        ) : null,
      )}
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: { marginTop: space.xs },
    ends: { flexDirection: 'row', justifyContent: 'space-between' },
    label: typography.tick,
    letter: { position: 'absolute', width: LETTER_WIDTH, textAlign: 'center' },
  }),
);
