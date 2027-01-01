import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ScanButton, ScanButtonTone } from './ScanButton';

it('does nothing while it is off', () => {
  const onPress = jest.fn();
  render(
    <ScanButton
      tone={ScanButtonTone.Main}
      label='Look up'
      onPress={onPress}
      disabled
    />,
  );
  fireEvent.press(screen.getByText('Look up'));
  expect(onPress).not.toHaveBeenCalled();
});
