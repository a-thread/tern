import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import BirdArt from '../BirdArt/BirdArt';
import type { Sky } from './models/flightPaths';
import type { Track } from './models/flightTrack';
import { groupTracks } from './models/groupTracks';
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
        // It never ends, so it mustn't hold back whatever waits for animations to finish.
        isInteraction: false,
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
  const tracks = useMemo(
    () => groupTracks(group, { width, height }),
    [group, width, height],
  );
  return (
    <>
      {group.birds.map((bird, i) => (
        <Flyer key={i} clock={clock} track={tracks[i]} bird={bird} />
      ))}
    </>
  );
}

type FlockProps = Partial<Sky> & { groups?: Group[] };

/**
 * Terns behind whatever is drawn after them, measuring their parent unless given a size.
 * With Reduce Motion on there is nothing, so keep a still bird of your own.
 */
function Flock({ width, height, groups = Migration.GROUPS }: FlockProps) {
  const still = useReduceMotion();
  const [measured, setMeasured] = useState<Sky>();
  const sky = width && height ? { width, height } : measured;
  if (still) return null;
  return (
    <View
      testID='flock'
      pointerEvents='none'
      style={StyleSheet.absoluteFill}
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        // A hidden view can measure 0 x 0, which has no paths to fly.
        if (w > 0 && h > 0) setMeasured({ width: w, height: h });
      }}
    >
      {sky
        ? groups.map((group, i) => (
            <FlockGroup key={i} group={group} {...sky} />
          ))
        : null}
    </View>
  );
}

// The calm day's scene redraws many times a second, and nothing about its birds changes.
export default memo(Flock);

const styles = StyleSheet.create({
  bird: { position: 'absolute' },
});
