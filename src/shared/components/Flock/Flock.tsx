import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import BirdArt from '../BirdArt/BirdArt';
import type { Sky } from './models/flightPaths';
import { sampleTrack, type Track } from './models/flightTrack';
import { Migration, type Group, type Member } from './models/migration';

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
  opacity,
}: {
  clock: Animated.Value;
  track: Track;
  bird: Member;
  opacity?: number;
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
          opacity,
          transform: [
            { translateX: along(track.x) },
            { translateY: along(track.y) },
            { rotate },
            { scaleY: along(track.side.values, track.side.at) },
          ],
        },
      ]}
    >
      <BirdArt
        size={bird.size}
        color={colors[bird.color]}
        frame={along(track.frame.values, track.frame.at)}
      />
    </Animated.View>
  );
}

function FlockGroup({ group, width, height }: { group: Group } & Sky) {
  const clock = useClock(group.lapMs);
  const tracks = useMemo(() => {
    const path = group.path({ width, height });
    return group.birds.map((bird) => sampleTrack({ ...group, path }, bird));
  }, [group, width, height]);
  return (
    <>
      {group.birds.map((bird, i) => (
        <Flyer
          key={i}
          clock={clock}
          track={tracks[i]}
          bird={bird}
          opacity={group.opacity}
        />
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
