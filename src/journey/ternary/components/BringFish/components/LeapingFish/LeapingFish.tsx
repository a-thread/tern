import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { colors } from '@shared/theme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { LEAP_INPUT, leapPath } from './models/leapPath';

export type Point = { x: number; y: number };

export class LeapTimes {
  static readonly MS = 750;
  static readonly FISH = 24;
  /** The glyph faces left; it is flipped to face right. */
  static readonly GLYPH_FACES_RIGHT = false;
}

/**
 * A fish leaping from your side (`from`) into a friend's badge (`to`), both in the parent's
 * coordinates. With Reduce Motion it isn't drawn and lands at once.
 */
export function LeapingFish({
  from,
  to,
  onLanded,
}: {
  from: Point;
  to: Point;
  onLanded: () => void;
}) {
  const still = useReduceMotion();
  const t = useRef(new Animated.Value(0)).current;
  const dx = to.x - from.x;
  const path = useMemo(() => leapPath(dx, to.y - from.y), [dx, to.y, from.y]);

  useEffect(() => {
    if (still) return onLanded();
    let landed: ReturnType<typeof setTimeout> | undefined;
    const leap = Animated.timing(t, {
      toValue: 1,
      duration: LeapTimes.MS,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    });
    leap.start(({ finished }) => {
      // Unmounting in the frame a native animation ends can drop nodes it still holds.
      if (finished) landed = setTimeout(onLanded, 30);
    });
    return () => {
      leap.stop();
      if (landed) clearTimeout(landed);
    };
    // onLanded changes each render; the leap runs once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, t]);

  if (still) return null;
  const along = <T extends number | string>(values: T[]) =>
    t.interpolate<T>({ inputRange: LEAP_INPUT, outputRange: values });
  const flip = dx >= 0 !== LeapTimes.GLYPH_FACES_RIGHT ? -1 : 1;
  return (
    <View
      testID='leaping-fish'
      style={[s.origin, { left: from.x, top: from.y }]}
      pointerEvents='none'
      importantForAccessibility='no-hide-descendants'
      accessibilityElementsHidden
    >
      <Animated.View
        style={[
          s.fish,
          {
            opacity: t.interpolate({
              inputRange: [0, 0.1, 0.92, 1],
              outputRange: [0, 1, 1, 0],
            }),
            transform: [
              { translateX: along(path.xs) },
              { translateY: along(path.ys) },
              { rotate: along(path.turns) },
              {
                scale: t.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0.7, 1.25, 0.8],
                }),
              },
              { scaleX: flip },
            ],
          },
        ]}
      >
        <Icon name='fish' size={LeapTimes.FISH} color={colors.sunDeep} />
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  origin: { position: 'absolute', width: 0, height: 0 },
  fish: {
    position: 'absolute',
    left: -LeapTimes.FISH / 2,
    top: -LeapTimes.FISH / 2,
    width: LeapTimes.FISH,
    height: LeapTimes.FISH,
  },
});
