import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { FlockLooks } from '@/journey/models/flockLooks';
import { FlockIcons } from '../../models/flockIcons';
import { type PlacedFriend } from '../../utils/flockPlacement';
import { type MapZoom, toFrame } from '../../utils/mapZoom';

/** Friends' names, in pills like a stop's, each in its friend's colour. */
export function FlockNames({
  friends,
  zoom,
  scale,
  width,
  height,
}: {
  friends: readonly PlacedFriend[];
  zoom: MapZoom;
  scale: number;
  width: number;
  height: number;
}) {
  const s = useStyles();
  return (
    <>
      {friends.map((friend) => {
        const at = toFrame(zoom, { x: friend.x * scale, y: friend.y * scale });
        if (at.x < 0 || at.x > width || at.y < 0 || at.y > height) return null;
        return (
          <View
            key={friend.key}
            pointerEvents='none'
            style={[
              s.name,
              {
                left: at.x - FlockIcons.NAME_W / 2,
                top: at.y + FlockIcons.NAME_BELOW,
                opacity: friend.resting ? FlockIcons.RESTING_OPACITY : 1,
              },
            ]}
          >
            <Text
              style={[s.text, { color: FlockLooks.color(friend.look) }]}
              numberOfLines={1}
            >
              {friend.name}
            </Text>
          </View>
        );
      })}
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    name: {
      position: 'absolute',
      width: FlockIcons.NAME_W,
      alignItems: 'center',
    },
    text: {
      ...typography.label,
      color: colors.onDark,
      backgroundColor: colors.chipOnDark,
      borderRadius: 10,
      overflow: 'hidden',
      paddingHorizontal: 9,
      paddingVertical: 3,
    },
  }),
);
