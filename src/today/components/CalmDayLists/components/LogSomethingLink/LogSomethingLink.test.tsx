import React from 'react';
import { render, screen } from '@testing-library/react-native';

import { LogSomethingLink } from './LogSomethingLink';

it('keeps its touch area off the line above it', () => {
  render(<LogSomethingLink onPress={() => {}} />);
  const { hitSlop } = screen.getByRole('button').props;
  expect(typeof hitSlop).toBe('object');
  expect(hitSlop.top ?? 0).toBe(0);
});
