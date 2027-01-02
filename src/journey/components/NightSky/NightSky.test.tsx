import React from 'react';
import { Animated } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { NightSky } from './NightSky';

let mockStill = false;
let mockFocused = true;
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => mockStill,
}));
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => mockFocused,
}));

beforeEach(() => {
  mockStill = false;
  mockFocused = true;
});

const shootingStar = () =>
  screen.queryByTestId('shooting-star', { includeHiddenElements: true });

describe('NightSky', () => {
  it('sends a shooting star across while Journey is showing', () => {
    render(<NightSky />);
    expect(shootingStar()).toBeTruthy();
  });

  it('sends none with Reduce Motion on', () => {
    mockStill = true;
    render(<NightSky />);
    expect(shootingStar()).toBeNull();
  });

  it('sends none while Journey is out of view', () => {
    mockFocused = false;
    render(<NightSky />);
    expect(shootingStar()).toBeNull();
  });

  it('stops its loops when Journey goes out of view', () => {
    const stops: jest.Mock[] = [];
    const loop = jest.spyOn(Animated, 'loop').mockImplementation(() => {
      const stop = jest.fn();
      stops.push(stop);
      return { start: jest.fn(), stop, reset: jest.fn() };
    });
    const sky = render(<NightSky />);
    mockFocused = false;
    sky.rerender(<NightSky />);
    // Three twinkle groups and the shooting star.
    expect(stops).toHaveLength(4);
    stops.forEach((stop) => expect(stop).toHaveBeenCalled());
    loop.mockRestore();
  });

  it('is hidden from screen readers', () => {
    render(<NightSky />);
    expect(screen.queryByTestId('night-sky')).toBeNull();
  });
});
