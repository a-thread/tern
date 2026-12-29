import React from 'react';
import { StyleSheet, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { FlockBadge } from '@/journey/ternary/components/FlockBadge/FlockBadge';

const LOOKS = [1, 4, 2];

class FlockSizes {
  /** Three of them, ringed and tucked, come to 66 points: `Feature`'s picture column. */
  static readonly BADGE = 26;
  static readonly OVERLAP = 12;
  static readonly RING = 2;
}

export function FlockPicture() {
  const s = useStyles();
  return (
    <View style={s.row} importantForAccessibility='no-hide-descendants'>
      {LOOKS.map((look, i) => (
        <View key={look} style={[s.ring, i > 0 && s.tucked]}>
          <FlockBadge look={look} size={FlockSizes.BADGE} />
        </View>
      ))}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    row: { flexDirection: 'row' },
    ring: {
      borderRadius: FlockSizes.BADGE / 2 + FlockSizes.RING,
      borderWidth: FlockSizes.RING,
      borderColor: colors.card,
    },
    tucked: { marginLeft: -FlockSizes.OVERLAP },
  }),
);
