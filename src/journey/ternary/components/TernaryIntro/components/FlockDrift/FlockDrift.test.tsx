import React from 'react';
import { render } from '@testing-library/react-native';

import { FlockDrift } from './FlockDrift';

let mockFocused = true;
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useIsFocused: () => mockFocused,
}));

const flock = () =>
  render(<FlockDrift />).queryByTestId('flock', {
    includeHiddenElements: true,
  });

describe('FlockDrift', () => {
  it('flies the far birds only while its screen is in front', () => {
    mockFocused = true;
    expect(flock()).not.toBeNull();
    mockFocused = false;
    expect(flock()).toBeNull();
  });
});
