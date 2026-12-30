import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';

import BirdArt from './BirdArt';

const frame = new Animated.Value(3).interpolate({
  inputRange: [0, 15],
  outputRange: [0, 15],
});

describe('BirdArt', () => {
  it('slides the sheet along to the frame it is given', () => {
    const { UNSAFE_getAllByType } = render(<BirdArt size={80} frame={frame} />);
    const { transform } = StyleSheet.flatten(
      UNSAFE_getAllByType(Animated.View)[0].props.style,
    );
    // Three cells along, each 1.25 times as wide as the bird.
    expect(transform[0].translateX.__getValue()).toBe(-300);
  });
});
