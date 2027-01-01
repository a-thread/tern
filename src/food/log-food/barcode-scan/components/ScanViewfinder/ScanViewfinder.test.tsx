import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { PermissionResponse } from 'expo-camera';

import { ScanViewfinder } from './ScanViewfinder';

jest.mock('expo-camera', () => ({ CameraView: 'CameraView' }));

it('asks for the camera while it is off', () => {
  const onAllow = jest.fn();
  render(
    <ScanViewfinder
      permission={{ granted: false, canAskAgain: true } as PermissionResponse}
      onAllow={onAllow}
      looking={false}
    />,
  );
  fireEvent.press(screen.getByText('Allow camera'));
  expect(onAllow).toHaveBeenCalled();
});
