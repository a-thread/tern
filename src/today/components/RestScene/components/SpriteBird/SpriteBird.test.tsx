import React from 'react';
import * as ReactNative from 'react-native';
import { Animated, Image, StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import BirdArt from '@shared/components/BirdArt/BirdArt';
import {
  poseAt,
  RestScenes,
  SceneMotion,
  settledPose,
} from '@/today/models/restScene';
import { departureBox } from '@/today/models/departureArt';
import { SpriteBird } from './SpriteBird';

const show = (motion: SceneMotion, ms: number) =>
  render(<SpriteBird bird={poseAt(motion, ms, 0).bird} unit={1} />);

const opacityOf = (ui: ReturnType<typeof show>, testID: string) =>
  StyleSheet.flatten(ui.getByTestId(testID).props.style).opacity;

describe('SpriteBird', () => {
  it('has no flying art while the tern stands', () => {
    const ui = render(<SpriteBird bird={settledPose().bird} unit={1} />);
    expect(ui.UNSAFE_queryAllByType(BirdArt)).toHaveLength(0);
  });

  // Loaded before it is needed, so the switch in mid-air never shows a blank.
  it('has the flying art ready, unseen, while the tern is still launching', () => {
    const ui = show(SceneMotion.Leaving, 0);
    expect(ui.UNSAFE_getAllByType(BirdArt)).toHaveLength(1);
    expect(opacityOf(ui, 'flying-tern')).toBe(0);
    expect(opacityOf(ui, 'landing-tern')).toBe(1);
  });

  // A tint would paint over the cap and far wing the landing sheet has.
  it('leaves the flying art its own colours', () => {
    const ui = show(SceneMotion.Leaving, 0);
    expect(ui.UNSAFE_getByType(BirdArt).props.color).toBeUndefined();
  });

  // The scene paints its own skies, where the dark page's slate cap washes out.
  it('keeps the navy cap in dark mode, standing and flying', () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('dark');
    const ui = show(SceneMotion.Leaving, 0);
    const sources = ui.UNSAFE_getAllByType(Image).map((i) => i.props.source);
    expect(sources).toContainEqual(
      require('../../../../../../assets/tern-landing.png'),
    );
    expect(sources).toContainEqual(
      require('../../../../../../assets/bird-sprite.png'),
    );
    jest.restoreAllMocks();
  });

  it('slides the flying sheet to the wingbeat it is on', () => {
    const { bird } = poseAt(SceneMotion.Leaving, RestScenes.FLIGHT_MS * 0.6, 0);
    const ui = show(SceneMotion.Leaving, RestScenes.FLIGHT_MS * 0.6);
    const { transform } = StyleSheet.flatten(
      ui.UNSAFE_getByType(Animated.View).props.style,
    );
    const cell = departureBox(bird, 1).width;
    expect(transform[0].translateX.__getValue()).toBeCloseTo(
      -(bird.wingbeat as number) * cell,
    );
  });

  it('swaps to the flying art once it is in the air', () => {
    const ui = show(SceneMotion.Leaving, RestScenes.FLIGHT_MS * 0.6);
    expect(opacityOf(ui, 'flying-tern')).toBe(1);
    expect(opacityOf(ui, 'landing-tern')).toBe(0);
  });
});
