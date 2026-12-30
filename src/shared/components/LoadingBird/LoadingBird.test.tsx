import React from 'react';
import { Animated } from 'react-native';
import { render } from '@testing-library/react-native';

import LoadingBird from './LoadingBird';

afterEach(() => jest.restoreAllMocks());

const flatten = (style: unknown) =>
  Object.assign({}, ...[style].flat(Infinity).filter(Boolean));

describe('LoadingBird', () => {
  it('announces itself as loading, and can say what is loading', () => {
    const { getByLabelText, rerender } = render(<LoadingBird />);
    expect(getByLabelText('Loading').props.accessibilityRole).toBe(
      'progressbar',
    );
    rerender(<LoadingBird label='Searching foods' />);
    getByLabelText('Searching foods');
  });

  it('is a square, sized by its width', () => {
    const { getByLabelText } = render(<LoadingBird size={100} />);
    const style = flatten(getByLabelText('Loading').props.style);
    expect(style.width).toBe(100);
    expect(style.height).toBe(100);
  });

  it('beats its wings on the native driver', () => {
    const timing = jest.spyOn(Animated, 'timing');
    render(<LoadingBird />);
    expect(timing).toHaveBeenCalledTimes(1);
    expect(timing.mock.calls[0][1].useNativeDriver).toBe(true);
  });

  it('takes as long over a beat as it is told', () => {
    const timing = jest.spyOn(Animated, 'timing');
    render(<LoadingBird beatMs={600} />);
    expect(timing.mock.calls[0][1].duration).toBe(600);
  });

  it('bobs only when asked to', () => {
    const lift = (bob?: number) =>
      render(<LoadingBird bob={bob} />)
        .UNSAFE_getAllByType(Animated.View)[0]
        .props.style.transform[0].translateY.__getValue();
    expect(lift()).toBe(0);
    expect(lift(3)).toBe(3);
  });
});
