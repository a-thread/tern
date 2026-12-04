import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { LEAP_INPUT, leapPath } from './models/leapPath';

export type Point = { x: number; y: number };

export class LeapTimes {
  static readonly MS = 950;
  static readonly FISH = 24;
  /** Material's fish glyph faces right; it is flipped to travel left. */
  static readonly GLYPH_FACES_RIGHT = true;
  /** Big as it comes up from below the screen, small as it drops into the splash. */
  static readonly START_SCALE = 2.4;
  static readonly END_SCALE = 0.55;
}

/**
 * A fish leaping up from below the screen (`from`) into a friend's badge (`to`), both in the
 * parent's coordinates, shrinking as it goes. With Reduce Motion it isn't drawn and lands at once.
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
  const { colors } = useTheme();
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
            // It starts off screen, so it's whole from the first frame; it fades into the splash.
            opacity: t.interpolate({
              inputRange: [0, 0.92, 1],
              outputRange: [1, 1, 0],
            }),
            transform: [
              { translateX: along(path.xs) },
              { translateY: along(path.ys) },
              { rotate: along(path.turns) },
              {
                scale: t.interpolate({
                  inputRange: [0, 1],
                  outputRange: [LeapTimes.START_SCALE, LeapTimes.END_SCALE],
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
