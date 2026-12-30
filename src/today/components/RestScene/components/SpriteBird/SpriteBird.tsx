import React, { useLayoutEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

import BirdArt from '@shared/components/BirdArt/BirdArt';
import { BirdSheet } from '@shared/models/birdSheet';
import { Wingbeat } from '@shared/models/wingbeat';
import { birdBox, Sprite, type ScenePose } from '@/today/models/restScene';
import { DepartureArt, departureBox } from '@/today/models/departureArt';

const SPRITE = require('../../../../../../assets/tern-landing.png');

/** `unit` is screen px per scene unit; `birdBox` puts the feet where the pose says. */
export function SpriteBird({
  bird,
  unit,
}: {
  bird: ScenePose['bird'];
  unit: number;
}) {
  const box = birdBox(bird, unit);
  const flying = bird.wingbeat !== null;

  return (
    <>
      <LandingTern bird={bird} box={box} hidden={flying} />
      {bird.departing ? (
        <FlyingTern bird={bird} unit={unit} hidden={!flying} />
      ) : null}
    </>
  );
}

function LandingTern({
  bird,
  box,
  hidden,
}: {
  bird: ScenePose['bird'];
  box: ReturnType<typeof birdBox>;
  hidden: boolean;
}) {
  return (
    <View
      testID='landing-tern'
      pointerEvents='none'
      style={[
        styles.birdFrame,
        {
          left: box.left,
          top: box.top,
          width: box.width,
          height: box.height,
          opacity: hidden ? 0 : 1,
          transform: [
            { rotate: `${bird.pitch}deg` },
            { scaleX: bird.facing },
            { scaleY: bird.breath },
          ],
        },
      ]}
    >
      <Image
        source={SPRITE}
        resizeMode='stretch'
        fadeDuration={0}
        style={{
          position: 'absolute',
          top: 0,
          left: -bird.frame * box.width,
          width: box.width * Sprite.FRAMES,
          height: box.height,
        }}
      />
    </View>
  );
}

function FlyingTern({
  bird,
  unit,
  hidden,
}: {
  bird: ScenePose['bird'];
  unit: number;
  hidden: boolean;
}) {
  const [value] = useState(() => new Animated.Value(0));
  const [frame] = useState(() =>
    value.interpolate({
      inputRange: [0, Wingbeat.FRAME_COUNT - 1],
      outputRange: [0, Wingbeat.FRAME_COUNT - 1],
    }),
  );
  useLayoutEffect(() => {
    value.setValue(bird.wingbeat ?? 0);
  }, [value, bird.wingbeat]);
  const box = departureBox(bird, unit);
  const size = box.width / BirdSheet.ART_SCALE;

  return (
    <View
      testID='flying-tern'
      pointerEvents='none'
      style={[
        styles.flying,
        {
          left: box.left + (box.width - size) / 2,
          top: box.top + (box.height - size) / 2,
          opacity: hidden ? 0 : 1,
          transform: [{ rotate: `${bird.pitch}deg` }, { scaleY: bird.breath }],
        },
      ]}
    >
      <BirdArt
        size={size}
        color={DepartureArt.BODY}
        backing={DepartureArt.CHEEK}
        frame={frame}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  birdFrame: {
    position: 'absolute',
    overflow: 'hidden',
  },
  flying: { position: 'absolute' },
});
