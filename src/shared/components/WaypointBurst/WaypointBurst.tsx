import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { font, radius, space } from '../../theme';
import { lightColors } from '../../theme/palette';
import { useTheme } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';

type Point = { x: number; y: number };

class Feathers {
  static readonly DURATION = 1700;
  static readonly PARTICLES = 14;
  static readonly FEATHER = '#8E7CC3';
}

/** Cheap deterministic pseudo-random in [0, 1) so a given award always looks the same. */
function rand(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function Feather() {
  return (
    <Svg width={20} height={20} viewBox='0 0 20 20'>
      <Path d='M3 18C3 8 9 2 18 2C18 10 12 16 4 17Z' fill={Feathers.FEATHER} />
      <Path
        d='M3 19L14 7'
        stroke='#F5F3EE'
        strokeWidth={1.1}
        strokeLinecap='round'
      />
    </Svg>
  );
}

function Sparkle() {
  const { colors } = useTheme();
  return (
    <Svg width={20} height={20} viewBox='0 0 20 20'>
      <Path
        d='M10 0L12.2 7.8L20 10L12.2 12.2L10 20L7.8 12.2L0 10L7.8 7.8Z'
        fill={colors.sun}
      />
    </Svg>
  );
}

/** Coordinates are relative to a full-screen container. Tick the total up on `onArrive`. */
export default function WaypointBurst({
  id,
  points,
  label,
  origin,
  target,
  onArrive,
  onDone,
}: {
  id: number;
  points?: number;
  label?: string;
  origin: Point;
  target: Point;
  onArrive: () => void;
  onDone: () => void;
}) {
  const t = useRef(new Animated.Value(0)).current;
  // With Reduce Motion on, nothing flies: the "+10" fades in and out in place, on the same timing.
  const still = useReduceMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: still ? 0 : Feathers.PARTICLES }, (_, i) => {
        const angle =
          -Math.PI +
          (i / (Feathers.PARTICLES - 1)) * Math.PI +
          (rand(id + i) - 0.5) * 0.5;
        const radius = 38 + rand(id * 3 + i) * 52;
        return {
          key: i,
          feather: i % 2 === 0,
          burstX: origin.x + Math.cos(angle) * radius,
          burstY: origin.y + Math.sin(angle) * radius - 6,
          delay: rand(id * 7 + i) * 0.22,
          size: 0.8 + rand(id * 5 + i) * 0.55,
          spin:
            (rand(id * 11 + i) > 0.5 ? 1 : -1) *
            (140 + rand(id * 13 + i) * 200),
        };
      }),
    [id, origin.x, origin.y, still],
  );

  useEffect(() => {
    const arrive = setTimeout(onArrive, Feathers.DURATION * 0.82);
    let done: ReturnType<typeof setTimeout> | undefined;
    Animated.timing(t, {
      toValue: 1,
      duration: Feathers.DURATION,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start(({ finished }) => {
      // Unmounting the same frame throws "Animated node … does not exist"; let it land first.
      if (finished) done = setTimeout(onDone, 120);
    });
    return () => {
      clearTimeout(arrive);
      if (done) clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents='none'>
      {particles.map((p) => {
        const e = p.delay;
        const range = [0, e + 0.001, e + 0.25, e + 0.75];
        return (
          <Animated.View
            key={p.key}
            style={[
              s.particle,
              {
                opacity: t.interpolate({
                  inputRange: [0, e + 0.001, e + 0.6, e + 0.75],
                  outputRange: [0, 1, 1, 0],
                }),
                transform: [
                  {
                    translateX: t.interpolate({
                      inputRange: range,
                      outputRange: [origin.x, origin.x, p.burstX, target.x],
                      easing: Easing.out(Easing.quad),
                    }),
                  },
                  {
                    translateY: t.interpolate({
                      inputRange: range,
                      outputRange: [origin.y, origin.y, p.burstY, target.y],
                      easing: Easing.out(Easing.quad),
                    }),
                  },
                  {
                    rotate: t.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', `${p.spin}deg`],
                    }),
                  },
                  {
                    scale: t.interpolate({
                      inputRange: range,
                      outputRange: [0, p.size, p.size, p.size * 0.35],
                    }),
                  },
                ],
              },
            ]}
          >
            {p.feather ? <Feather /> : <Sparkle />}
          </Animated.View>
        );
      })}

      {points ? (
        <Animated.View
          style={[
            s.label,
            {
              left: origin.x - 90,
              top: origin.y - 34,
              opacity: t.interpolate({
                inputRange: [0, 0.06, 0.6, 0.85],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateY: t.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, still ? 0 : -34],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={s.backing}>
            <Text style={s.points}>+{points}</Text>
            {label ? <Text style={s.reason}>{label}</Text> : null}
          </View>
        </Animated.View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  particle: {
    position: 'absolute',
    left: -10,
    top: -10,
    width: 20,
    height: 20,
  },
  label: { position: 'absolute', width: 180, alignItems: 'center' },
  // The burst starts wherever the hero is, which once scrolled is the pale page.
  backing: {
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingBottom: space.xs,
    borderRadius: radius.lg,
    backgroundColor: lightColors.waypointBacking,
  },
  points: {
    fontFamily: font.displayMedium,
    fontSize: 30,
    color: lightColors.onDark,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 6,
  },
  reason: {
    textAlign: 'center',
    fontFamily: font.semibold,
    fontSize: 11.5,
    color: lightColors.onDark,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowRadius: 4,
  },
});
