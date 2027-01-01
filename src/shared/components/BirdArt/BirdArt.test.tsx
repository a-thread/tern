import { readFileSync } from 'fs';
import { join } from 'path';
import React from 'react';
import * as ReactNative from 'react-native';
import { Animated, Image, StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import BirdArt from './BirdArt';

const frame = new Animated.Value(3).interpolate({
  inputRange: [0, 15],
  outputRange: [0, 15],
});

describe('BirdArt', () => {
  // Android halves an image over 2048 px wide unless told not to, and this sheet is 4096.
  it('draws the sheet at full resolution', () => {
    const { UNSAFE_getByType } = render(<BirdArt size={72} frame={frame} />);
    expect(UNSAFE_getByType(Image).props.resizeMethod).toBe('none');
  });

  it('slides the sheet along to the frame it is given', () => {
    const { UNSAFE_getAllByType } = render(<BirdArt size={80} frame={frame} />);
    const { transform } = StyleSheet.flatten(
      UNSAFE_getAllByType(Animated.View)[0].props.style,
    );
    // Three cells along, each 1.25 times as wide as the bird.
    expect(transform[0].translateX.__getValue()).toBe(-300);
  });

  it('paints only the face white, over the backing colour', () => {
    const { UNSAFE_getAllByType } = render(
      <BirdArt size={72} frame={frame} backing='#12181E' />,
    );
    const [under, face] = UNSAFE_getAllByType(Image);
    expect(under.props.tintColor).toBe('#12181E');
    expect(face.props.source).toEqual(
      require('../../../../assets/bird-sprite-face.png'),
    );
    expect(face.props.tintColor).toBe('#FFFFFF');
  });

  // The cheek and feather lines are holes in the art, so whatever flies behind shows through.
  it('fills the holes with the backing colour, under the art', () => {
    const { UNSAFE_getAllByType } = render(
      <BirdArt size={72} frame={frame} backing='#abcdef' />,
    );
    const [under, , art] = UNSAFE_getAllByType(Image);
    expect(under.props.tintColor).toBe('#abcdef');
    expect(under.props.resizeMethod).toBe('none');
    expect(art.props.tintColor).toBeUndefined();
  });

  it('draws the slate-capped sheet in dark mode', () => {
    jest
      .spyOn(ReactNative, 'useColorScheme')
      .mockReturnValue('dark');
    const { UNSAFE_getByType } = render(<BirdArt size={72} frame={frame} />);
    expect(UNSAFE_getByType(Image).props.source).toEqual(
      require('../../../../assets/bird-sprite-dark.png'),
    );
    jest.restoreAllMocks();
  });

  // Android fades a new image in, which blinked the bird on every remount.
  it('shows every sheet at once, without a fade', () => {
    const { UNSAFE_getAllByType } = render(
      <BirdArt size={72} frame={frame} backing='#abcdef' />,
    );
    const fades = UNSAFE_getAllByType(Image).map((i) => i.props.fadeDuration);
    expect(fades).toEqual([0, 0, 0]);
  });

  // Older Android graphics chips can't draw an image wider than 4096 px.
  it.each([
    ['bird-sprite.png', 4096],
    ['bird-sprite-dark.png', 4096],
    // A plain filled shape: full size would only cost memory.
    ['bird-sprite-backing.png', 2048],
    ['bird-sprite-face.png', 2048],
  ])('ships %s no wider than %i px', (name, widest) => {
    const png = readFileSync(join(__dirname, '../../../../assets', name));
    expect(png.readUInt32BE(16)).toBeLessThanOrEqual(widest);
  });
});
