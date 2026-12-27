import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { OnlineSearchNote } from './OnlineSearchNote';

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));

describe('OnlineSearchNote', () => {
  it('leads to Tern Plus', () => {
    render(<OnlineSearchNote />);
    fireEvent.press(screen.getByText('See Tern Plus'));
    expect(mockNavigate).toHaveBeenCalledWith('Plus');
  });
});
