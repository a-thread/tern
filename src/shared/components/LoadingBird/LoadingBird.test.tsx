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

  it('can be scenery: nothing for a screen reader to announce', () => {
    const { queryByLabelText } = render(<LoadingBird decorative />);
    expect(
      queryByLabelText('Loading', { includeHiddenElements: true }),
    ).toBeNull();
  });

  it('beats its wings faster at a higher speed, so birds can be out of step', () => {
    const timing = jest.spyOn(Animated, 'timing');
    render(<LoadingBird speed={1} />);
    const normal = timing.mock.calls[0][1].duration as number;
    timing.mockClear();
    render(<LoadingBird speed={2} />);
    expect(timing.mock.calls[0][1].duration).toBe(normal / 2);
  });

  it('holds one frame without beating when given one', () => {
    const timing = jest.spyOn(Animated, 'timing');
    render(<LoadingBird frame={12} />);
    expect(timing).not.toHaveBeenCalled();
  });

  it('waits before the first beat when given a delay', () => {
    const delay = jest.spyOn(Animated, 'delay');
    render(<LoadingBird delay={400} />);
    expect(delay).toHaveBeenCalledWith(400);
  });
});
