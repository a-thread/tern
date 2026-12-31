import React from 'react';
import { Animated } from 'react-native';
import { render } from '@testing-library/react-native';

import WaterGlass from './WaterGlass';

let mockStill = false;
jest.mock('@shared/hooks/useReduceMotion', () => ({
  useReduceMotion: () => mockStill,
}));

describe('WaterGlass', () => {
  it('does not slosh when reduce motion is turned off', () => {
    mockStill = true;
    const ui = render(<WaterGlass progress={0.5} pourKey={0} />);
    const timing = jest.spyOn(Animated, 'timing');
    mockStill = false;
    ui.rerender(<WaterGlass progress={0.5} pourKey={0} />);
    expect(timing).not.toHaveBeenCalled();
    timing.mockRestore();
  });
});
