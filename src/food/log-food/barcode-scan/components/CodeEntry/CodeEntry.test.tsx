import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { CodeEntry } from './CodeEntry';

const onLookUp = jest.fn();
const show = (code: string) =>
  render(
    <CodeEntry
      code={code}
      onChange={jest.fn()}
      busy={false}
      onLookUp={onLookUp}
      onBack={jest.fn()}
    />,
  );

beforeEach(() => onLookUp.mockClear());

it('waits for a whole barcode before looking it up', () => {
  show('1234');
  fireEvent.press(screen.getByText('Look up'));
  expect(onLookUp).not.toHaveBeenCalled();
});

it('looks up a whole barcode', () => {
  show('12345670');
  fireEvent.press(screen.getByText('Look up'));
  expect(onLookUp).toHaveBeenCalled();
});
