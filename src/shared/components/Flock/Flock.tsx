import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import type { ColorToken } from '../../theme/palette';
import { useTheme } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import LoadingBird from '../LoadingBird/LoadingBird';
import {
  loopTheLoop,
  Pose,
  sampleTrack,
  tallEight,
  wideEight,
  type FlightPath,
  type Sky,
  type Track,
  type Wingmate,
} from './models/flightPaths';

/** Smaller and paler reads as farther away. */
type Member = Wingmate & {
  size: number;
  color: ColorToken;
  /** Wingbeat speed, and how long before the first beat, so no two flap in step. */
  speed: number;
  delay: number;
};

type Group = {
  path: (sky: Sky) => FlightPath;
  /** Time for one lap, in ms. */
  ms: number;
  /** How far round the group is when it first appears. */
  start: number;
  birds: Member[];
};

/** The sprite frame each pose holds: wings level to glide, both raised and open to bank. Flapping holds none. */
const HELD_FRAME: Record<Pose, number | undefined> = {
  [Pose.Flap]: undefined,
  [Pose.Glide]: 5,
  [Pose.Bank]: 1,
};

/** Terns travel in small loose flocks, not a V. */
class Migration {
  static readonly GROUPS: Group[] = [
    {
      path: tallEight,
      ms: 12000,
      start: 0.06,
      // prettier-ignore
      birds: [
        { lead: 0.034, dx: 0, dy: 0, bob: 4, bobs: 5, size: 34, color: 'waterMid', speed: 2.3, delay: 0 },
        { lead: 0, dx: -26, dy: 18, bob: 6, bobs: 4, size: 27, color: 'waterMid', speed: 2.1, delay: 190 },
        { lead: 0.008, dx: 24, dy: 30, bob: 5, bobs: 6, size: 22, color: 'waterLight', speed: 2.4, delay: 90 },
      ],
    },
    {
      path: loopTheLoop,
      ms: 9000,
      start: 0.16,
      // prettier-ignore
      birds: [
        { lead: 0.062, dx: 0, dy: 0, bob: 3, bobs: 4, size: 30, color: 'waterLight', speed: 2.2, delay: 120 },
        { lead: 0.03, dx: -6, dy: 22, bob: 4, bobs: 5, size: 24, color: 'dove', speed: 1.9, delay: 310 },
        { lead: 0, dx: 8, dy: -10, bob: 5, bobs: 3, size: 21, color: 'waterLight', speed: 2.5, delay: 40 },
      ],
    },
    {
      path: wideEight,
      ms: 10000,
      start: 0.55,
      // prettier-ignore
      birds: [
        { lead: 0.05, dx: 0, dy: 0, bob: 5, bobs: 4, size: 26, color: 'dove', speed: 2.0, delay: 250 },
        { lead: 0.012, dx: 14, dy: 24, bob: 4, bobs: 6, size: 21, color: 'waterLight', speed: 2.3, delay: 70 },
        { lead: 0, dx: -18, dy: -12, bob: 6, bobs: 3, size: 18, color: 'dove', speed: 1.8, delay: 160 },
      ],
    },
  ];
}

/** Loops 0 → 1 on the native thread, so a busy JS thread can't stall the flight. */
function useClock(ms: number) {
  const clock = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const run = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: ms,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    clock.setValue(0);
    run.start();
    return () => run.stop();
  }, [clock, ms]);
  return clock;
}

function Flyer({
  clock,
  track,
  bird,
}: {
  clock: Animated.Value;
  track: Track;
  bird: Member;
}) {
  const { colors } = useTheme();
  const along = (outputRange: number[], inputRange = track.at) =>
    clock.interpolate({ inputRange, outputRange });
  const rotate = clock.interpolate({
    inputRange: track.at,
    outputRange: track.angle.map((a) => `${a}deg`),
  });
  return (
    <Animated.View
      style={[
        styles.bird,
        {
          left: -bird.size / 2,
          top: -bird.size / 2,
          transform: [
            { translateX: along(track.x) },
            { translateY: along(track.y) },
            { rotate },
            { scaleY: along(track.roll, track.rollAt) },
          ],
        },
      ]}
    >
      {Object.values(Pose).map((pose) => (
        <Animated.View
          key={pose}
          style={[
            pose !== Pose.Flap && StyleSheet.absoluteFill,
            {
              opacity: along(track.poses[pose].values, track.poses[pose].at),
            },
          ]}
        >
          <LoadingBird
            decorative
            size={bird.size}
            color={colors[bird.color]}
            speed={bird.speed}
            delay={bird.delay}
            frame={HELD_FRAME[pose]}
          />
        </Animated.View>
      ))}
    </Animated.View>
  );
}

function FlockGroup({ group, width, height }: { group: Group } & Sky) {
  const clock = useClock(group.ms);
  const tracks = useMemo(() => {
    const path = group.path({ width, height });
    return group.birds.map((bird) => sampleTrack(path, group.start, bird));
  }, [group, width, height]);
  return (
    <>
      {group.birds.map((bird, i) => (
        <Flyer key={i} clock={clock} track={tracks[i]} bird={bird} />
      ))}
    </>
  );
}

/**
 * Migrating terns flying loops and figure eights over a sky of the given size, behind whatever is
 * drawn after it. Scenery only: with Reduce Motion on there is nothing, so keep a still bird of your own.
 */
export default function Flock({ width, height }: Sky) {
  const still = useReduceMotion();
  if (still) return null;
  return (
    <View pointerEvents='none' style={StyleSheet.absoluteFill}>
      {Migration.GROUPS.map((group, i) => (
        <FlockGroup key={i} group={group} width={width} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bird: { position: 'absolute' },
});
