import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ScanResult } from './ScanResult';
import { ScanPhaseKind } from '../../models/scanPhase';

it('retries or adds by hand after a connection error, keeping the barcode', () => {
  const onRetry = jest.fn();
  const onAddByHand = jest.fn();
  render(
    <ScanResult
      phase={{ kind: ScanPhaseKind.Error, barcode: '12345670' }}
      onScanAgain={jest.fn()}
      onRetry={onRetry}
      onChoosePhoto={jest.fn()}
      onAddByHand={onAddByHand}
    />,
  );
  fireEvent.press(screen.getByText('Try again'));
  expect(onRetry).toHaveBeenCalled();
  fireEvent.press(screen.getByText('Add food by hand'));
  expect(onAddByHand).toHaveBeenCalledWith({ barcode: '12345670' });
});
