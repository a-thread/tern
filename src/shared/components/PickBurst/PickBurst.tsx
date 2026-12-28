import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../../theme/useTheme';
import { BurstLooks, type BurstLook } from './models/burstLook';

class Burst {
  static readonly PIECE = 10;
  static readonly BURST_MS = 800;
  /** Points sampled along each arc, as in the water splash, so the flight reads as a curve. */
  static readonly STEPS = 8;
  /** When each ripple starts, as a share of the burst. */
  static readonly RING_DELAYS = [0, 0.15];
  static readonly STEP_INPUT = Array.from(
    { length: Burst.STEPS + 1 },
    (_, i) => i / Burst.STEPS,
  );
  /** A dial's ring: its radius, and the share of the burst spent drawing it before it flies apart. */
  static readonly DIAL_RADIUS = 16;
  static readonly DIAL_DRAWN = 0.35;
  /** How much of the height a burst keeps in a short row. */
  static readonly FLAT = 0.55;
}

type Piece = {
  xs: number[];
  ys: number[];
  size: number;
  /** Where it starts turning from, and how far it turns, in degrees. */
  facing: number;
  spin: number;
  second: boolean;
  /** When it appears, as a share of the burst. */
  appear: number;
};

const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const range = ([lo, hi]: readonly [number, number]) => between(lo, hi);
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

function makePieces(look: BurstLook, flat: boolean): Piece[] {
  const squash = flat ? Burst.FLAT : 1;
  return Array.from({ length: look.count }, (_, i) => {
    const angle = (i / look.count) * Math.PI * 2 + between(-0.25, 0.25);
    const reach = range(look.reach);
    const fall = range(look.fall);
    const turns = between(1, 2);
    const start = look.dial ? Burst.DIAL_RADIUS : 0;
    // A dial holds still while its ring draws, then flies out; the rest start moving at once.
    const out = (t: number) =>
      easeOut(
        look.dial
          ? Math.max(0, (t - Burst.DIAL_DRAWN) / (1 - Burst.DIAL_DRAWN))
          : t,
      );
    return {
      xs: Burst.STEP_INPUT.map(
        (t) =>
          Math.cos(angle) * (start + reach * out(t)) +
          Math.sin(t * Math.PI * 2 * turns) * look.sway,
      ),
      ys: Burst.STEP_INPUT.map(
        (t) =>
          (Math.sin(angle) * (start + reach * out(t)) -
            (look.dial ? 0 : 8) * easeOut(t) +
            fall * t * t) *
          squash,
      ),
      size: range(look.size),
      // A petal's tip is drawn pointing up, so turn it to face the way it flies.
      facing: look.radial ? (angle * 180) / Math.PI + 90 : 0,
      spin: between(-look.spin, look.spin),
      second: i % 2 === 0,
      appear: look.dial ? (i / look.count) * Burst.DIAL_DRAWN : 0,
    };
  });
}

/**
 * A burst in `look` from the middle of whatever it sits in; gone once it has faded. `color` is the
 * ripples'. `flat` keeps it low, for a short row that sits in a clipping card.
 */
export function PickBurst({
  color,
  look = BurstLooks.STARS,
  flat = false,
  left = '50%',
}: {
  color: string;
  look?: BurstLook;
  flat?: boolean;
  /** Where it comes from across its parent; the middle by default. */
  left?: number | `${number}%`;
}) {
  const { colors } = useTheme();
  const t = useRef(new Animated.Value(0)).current;
  const [done, setDone] = useState(false);
  const pieces = useMemo(() => makePieces(look, flat), [look, flat]);

  useEffect(() => {
    const run = Animated.timing(t, {
      toValue: 1,
      duration: Burst.BURST_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    });
    run.start(({ finished }) => finished && setDone(true));
    return () => run.stop();
  }, [t]);

  if (done) return null;
  const along = <T extends number | string>(values: T[]) =>
    t.interpolate<T>({ inputRange: Burst.STEP_INPUT, outputRange: values });
  const squash = flat ? Burst.FLAT : 1;

  return (
    <Animated.View style={[s.origin, { left }]} pointerEvents='none'>
      {look.glow ? (
        <Animated.View
          style={[
            s.glow,
            {
              backgroundColor: colors[look.fills[0]],
              opacity: t.interpolate({
                inputRange: [0, 0.15, 0.7],
                outputRange: [0, 0.3, 0],
                extrapolate: 'clamp',
              }),
              transform: [
                { scaleY: squash },
                {
                  scale: t.interpolate({
                    inputRange: [0, 0.7],
                    outputRange: [0.3, 2.4],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}
      {Burst.RING_DELAYS.slice(0, look.ripples).map((d) => (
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
                { scaleY: squash },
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
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            s.piece,
            {
              opacity: t.interpolate({
                inputRange: [0, p.appear, p.appear + 0.1, 0.6, 1],
                outputRange: [0, 0, 1, 1, 0],
              }),
              transform: [
                { translateX: along(p.xs) },
                { translateY: along(p.ys) },
                {
                  rotate: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: [`${p.facing}deg`, `${p.facing + p.spin}deg`],
                  }),
                },
                {
                  scale: t.interpolate({
                    inputRange: [0, p.appear + 0.15, 1],
                    outputRange: [0.2, p.size * 1.1, p.size * 0.4],
                  }),
                },
              ],
            },
          ]}
        >
          <Svg width={Burst.PIECE} height={Burst.PIECE} viewBox='0 0 10 10'>
            <Path
              d={look.shapes[p.second ? 1 : 0]}
              fill={colors[look.fills[p.second ? 1 : 0]]}
              stroke={p.second ? colors[look.edge] : 'none'}
              strokeWidth={0.7}
            />
          </Svg>
        </Animated.View>
      ))}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  origin: { position: 'absolute', top: '50%', width: 0, height: 0 },
  glow: {
    position: 'absolute',
    left: -20,
    top: -20,
    width: 40,
    height: 40,
    borderRadius: 20,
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
  piece: {
    position: 'absolute',
    left: -Burst.PIECE / 2,
    top: -Burst.PIECE / 2,
  },
});
