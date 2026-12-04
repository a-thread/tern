import React from 'react';
import { StyleSheet, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';

export function Radio({ on }: { on: boolean }) {
  const s = useStyles();
  return <View style={[s.radio, on && s.radioOn]} />;
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    radio: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: colors.border,
      marginTop: 1,
    },
    radioOn: { borderWidth: 5, borderColor: colors.coral },
  }),
);
