import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import BarcodeScanScreen from './BarcodeScanScreen';
import { useBarcodeLookup } from './hooks/useBarcodeLookup';
import { ScanPhaseKind } from './models/scanPhase';
import { mockPlus } from '@/domain/subscription/subscription.mock';

let mockGranted = false;
jest.mock('expo-camera', () => ({
  CameraView: 'CameraView',
  useCameraPermissions: () => [
    { granted: mockGranted, canAskAgain: true },
    jest.fn(),
  ],
}));
let mockFocused = true;
jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => mockFocused,
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0 }),
}));
jest.mock(
  '@/domain/subscription/SubscriptionContext',
  () =>
    jest.requireActual('@/domain/subscription/subscription.mock')
      .subscriptionContextMock,
);
const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));
jest.mock('./hooks/useBarcodeLookup', () => ({ useBarcodeLookup: jest.fn() }));
jest.mock('../hooks/useSessionAdditions', () => ({
  useSessionAdditions: () => [],
}));
jest.mock('../hooks/useAnnounceAddition', () => ({
  useAnnounceAddition: jest.fn(),
}));

const lookupPhoto = jest.fn();
const lookup = jest.fn();
const scanAgain = jest.fn();
const show = (kind = ScanPhaseKind.Scanning, photo?: string) => {
  (useBarcodeLookup as jest.Mock).mockReturnValue({
    phase: { kind },
    photo,
    lookup,
    lookupPhoto,
    scanAgain,
    retry: jest.fn(),
  });
  const props = { navigation: {}, route: { params: {} } } as never;
  render(
    <BarcodeScanScreen
      {...(props as React.ComponentProps<typeof BarcodeScanScreen>)}
    />,
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  mockPlus.active = true;
  mockGranted = false;
  mockFocused = true;
});

it('reads a photo with Plus, without camera access', () => {
  show();
  fireEvent.press(screen.getByText('Photo'));
  expect(lookupPhoto).toHaveBeenCalled();
  expect(mockNavigate).not.toHaveBeenCalled();
});

it('offers Plus instead of the photo picker without it', () => {
  mockPlus.active = false;
  show();
  fireEvent.press(screen.getByText('Photo · Plus'));
  expect(mockNavigate).toHaveBeenCalledWith('Plus');
  expect(lookupPhoto).not.toHaveBeenCalled();
});

it('says a photo had no barcode, without camera access', () => {
  show(ScanPhaseKind.NoBarcodeInPhoto);
  expect(screen.getByText('No barcode found in that photo')).toBeTruthy();
});

it('stops the camera reading while another screen covers it', () => {
  mockGranted = true;
  mockFocused = false;
  show();
  expect(
    screen.UNSAFE_getByType('CameraView' as never).props.onBarcodeScanned,
  ).toBeUndefined();
});

it('shows the chosen photo in the viewfinder', () => {
  show(ScanPhaseKind.Looking, 'file:///photo.jpg');
  expect(screen.getByLabelText('The photo you chose').props.source).toEqual({
    uri: 'file:///photo.jpg',
  });
});

it('types a code and goes back to the choices', () => {
  show();
  fireEvent.press(screen.getByText('Type code'));
  fireEvent.changeText(screen.getByLabelText('Barcode number'), '1234-5670');
  fireEvent.press(screen.getByText('Look up'));
  expect(lookup).toHaveBeenCalledWith('12345670');
  expect(screen.getByText('Type code')).toBeTruthy();
});

it('offers only two ways on after a miss', () => {
  show(ScanPhaseKind.Miss);
  expect(screen.getByText('Not in Open Food Facts')).toBeTruthy();
  expect(screen.queryByText('Photo')).toBeNull();
  fireEvent.press(screen.getByText('Scan again'));
  expect(scanAgain).toHaveBeenCalled();
});

it('goes back to the camera from a photo with no barcode', () => {
  show(ScanPhaseKind.NoBarcodeInPhoto);
  fireEvent.press(screen.getByText('Use camera'));
  expect(scanAgain).toHaveBeenCalled();
  fireEvent.press(screen.getByText('Choose another'));
  expect(lookupPhoto).toHaveBeenCalled();
});

it('stops the camera reading while a code is typed', () => {
  mockGranted = true;
  show();
  fireEvent.press(screen.getByText('Type code'));
  expect(
    screen.UNSAFE_getByType('CameraView' as never).props.onBarcodeScanned,
  ).toBeUndefined();
});
