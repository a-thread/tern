import React from 'react';
import { G, Image as SvgImage } from 'react-native-svg';

import { FlockLooks } from '@/journey/models/flockLooks';
import { FlockIcons } from '../../models/flockIcons';
import { type PlacedFriend } from '../../utils/flockPlacement';

/**
 * Each friend's own tern, in their colour. Turned and scaled back by the map's own zoom, so
 * it stays right side up and the same size on screen.
 */
export function FlockTerns({
  friends,
  rotate,
  k,
}: {
  friends: readonly PlacedFriend[];
  /** The map's turn and zoom. */
  rotate: number;
  k: number;
}) {
  return (
    <>
      {friends.map((friend) => (
        <G
          key={friend.key}
          transform={`translate(${friend.x}, ${friend.y}) rotate(${-rotate}) scale(${1 / k})`}
          opacity={friend.resting ? FlockIcons.RESTING_OPACITY : 1}
        >
          <SvgImage
            href={FlockLooks.source(friend.look)}
            x={-FlockIcons.SIZE / 2}
            y={-FlockIcons.SIZE / 2}
            width={FlockIcons.SIZE}
            height={FlockIcons.SIZE}
          />
        </G>
      ))}
    </>
  );
}
