import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '@shared/theme/useTheme';

const SPARKS = 18;
const SPARK = 10;
const BURST_MS = 800;
/** Points sampled along each arc, as in the water splash, so the flight reads as a curve. */
const STEPS = 8;
/** When each ripple starts, as a share of the burst. */
const RING_DELAYS = [0, 0.15];
const STEP_INPUT = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const STAR =
  'M5 0C5.6 3.4 6.6 4.4 10 5C6.6 5.6 5.6 6.6 5 10C4.4 6.6 3.4 5.6 0 5C3.4 4.4 4.4 3.4 5 0Z';

type Spark = {
  xs: number[];
  ys: number[];
  size: number;
  spin: number;
  white: boolean;
};

const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

/** Sparkles thrown out all round, leaning up, then drifting down as they fade. */
function makeSparks(flat: number): Spark[] {
  return Array.from({ length: SPARKS }, (_, i) => {
    const angle = (i / SPARKS) * Math.PI * 2 + between(-0.25, 0.25);
    const reach = between(34, 72);
    const sink = between(10, 22);
    return {
      xs: STEP_INPUT.map((t) => Math.cos(angle) * reach * easeOut(t)),
      ys: STEP_INPUT.map(
        (t) =>
          (Math.sin(angle) * reach * easeOut(t) -
            8 * easeOut(t) +
            sink * t * t) *
          flat,
      ),
      size: between(0.8, 1.7),
      spin: between(-200, 200),
      white: i % 2 === 0,
    };
  });
}

/**
 * Yellow and white sparkles and two ripples from the middle of whatever it sits in; gone once they've faded.
 * `flat` squashes it sideways-only, for a short row that sits in a clipping card. */
export function PickBurst({
  color,
  flat = false,
}: {
  color: string;
  flat?: boolean;
}) {
  const { colors } = useTheme();
  const t = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  const sparks = useMemo(() => makeSparks(flat ? 0.5 : 1), [flat]);

  useEffect(() => {
    const run = Animated.timing(t, {
      toValue: 1,
      duration: BURST_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start(({ finished }) => finished && setDone(true));
    return () => run.stop();
  }, [t]);

  if (done) return null;
  const along = <T extends number | string>(values: T[]) =>
    t.interpolate<T>({ inputRange: STEP_INPUT, outputRange: values });

  return (
    <Animated.View style={s.origin} pointerEvents='none'>
      {RING_DELAYS.map((d) => (
        <Animated.View
          key={d}
          style={[
            s.ring,
            {
              borderColor: color,
              opacity: t.interpolate({
                inputRange: [d, d + 0.5],
                outputRange: [0.7, 0],
                extrapolate: 'clamp',
              }),
              transform: [
                { scaleY: flat ? 0.5 : 1 },
                {
                  scale: t.interpolate({
                    inputRange: [d, d + 0.5],
                    outputRange: [0.5, 2.8],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        />
      ))}
      {sparks.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            s.spark,
            {
              opacity: t.interpolate({
                inputRange: [0, 0.1, 0.6, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                { translateX: along(p.xs) },
                { translateY: along(p.ys) },
                {
                  rotate: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', `${p.spin}deg`],
                  }),
                },
                {
                  scale: t.interpolate({
                    inputRange: [0, 0.15, 1],
                    outputRange: [0.2, p.size * 1.1, p.size * 0.4],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg width={SPARK} height={SPARK} viewBox='0 0 10 10'>
            <Path
              d={STAR}
              fill={p.white ? colors.onAction : colors.sun}
              // White needs an edge to read on a light card.
              stroke={p.white ? colors.sun : 'none'}
              strokeWidth={0.7}
            />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  origin: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 0,
    height: 0,
  },
  ring: {
    position: 'absolute',
    left: -16,
    top: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
  },
  spark: { position: 'absolute', left: -SPARK / 2, top: -SPARK / 2 },
});
