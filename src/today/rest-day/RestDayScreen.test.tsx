import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import RestDayScreen from './RestDayScreen';

describe('RestDayScreen', () => {
  it('draws the close mark and the day name unfaded, so they can be read', () => {
    const props = {
      navigation: { goBack: jest.fn() },
      route: { params: { dayName: 'Sunday', steps: 1200, waypoints: 10 } },
    } as unknown as React.ComponentProps<typeof RestDayScreen>;
    render(<RestDayScreen {...props} />);

    for (const text of ['✕', 'Sunday'])
      expect(
        StyleSheet.flatten(screen.getByText(text).props.style).opacity,
      ).toBeUndefined();
  });
});
