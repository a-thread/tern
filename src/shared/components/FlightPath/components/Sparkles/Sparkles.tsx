import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

class Burst {
  static readonly MS = 700;
  static readonly REACH = 22;
  static readonly SIZE = 5;
  static readonly DIRECTIONS = Array.from(
    { length: 8 },
    (_, i) => (i * Math.PI) / 4,
  );
}

/** One burst of little diamonds from this view's origin. */
export function Sparkles() {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const burst = Animated.timing(t, {
      toValue: 1,
      duration: Burst.MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    burst.start();
    return () => burst.stop();
  }, [t]);

  return (
    <>
      {Burst.DIRECTIONS.map((angle, i) => (
        <Animated.View
          key={angle}
          testID='sparkle'
          pointerEvents='none'
          style={[
            s.spark,
            {
              opacity: t.interpolate({
                inputRange: [0, 0.1, 0.6, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateX: t.interpolate({
                    inputRange: [0, 1],
                    // Every other one falls short, so it isn't a perfect ring.
                    outputRange: [
                      0,
                      Math.cos(angle) * Burst.REACH * (i % 2 ? 0.7 : 1),
                    ],
                  }),
                },
                {
                  translateY: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      0,
                      Math.sin(angle) * Burst.REACH * (i % 2 ? 0.7 : 1),
                    ],
                  }),
                },
                { rotate: '45deg' },
              ],
            },
          ]}
        />
      ))}
    </>
  );
}

const s = StyleSheet.create({
  spark: {
    position: 'absolute',
    left: -Burst.SIZE / 2,
    top: -Burst.SIZE / 2,
    width: Burst.SIZE,
    height: Burst.SIZE,
    backgroundColor: '#FBFAF7',
  },
});
