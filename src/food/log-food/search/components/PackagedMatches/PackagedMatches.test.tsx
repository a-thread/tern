import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import type { SearchResult } from '@/domain/food/sources/searchResult';
import { PackagedMatches } from './PackagedMatches';

const mockNavigate = jest.fn();
jest.mock('@/navigation/useAppNavigation', () => ({
  useRootNavigation: () => ({ navigate: mockNavigate }),
}));

const match = (name: string, brand?: string) =>
  ({ id: name, name, brand }) as SearchResult;

describe('PackagedMatches', () => {
  it('shows the best match and how many more, leading to Tern Plus', () => {
    render(
      <PackagedMatches
        matches={[match('Vanilla yogurt', 'Chobani'), match('b'), match('c')]}
      />,
    );
    expect(
      screen.getByText('Chobani · Unlock it and 2 more with Tern Plus'),
    ).toBeTruthy();
    fireEvent.press(screen.getByText('Vanilla yogurt'));
    expect(mockNavigate).toHaveBeenCalledWith('Plus');
  });

  it('counts no others where there is only one', () => {
    render(<PackagedMatches matches={[match('Vanilla yogurt')]} />);
    expect(screen.getByText('Unlock with Tern Plus')).toBeTruthy();
  });

  it('leaves off a brand the name already says, keeping the count', () => {
    render(
      <PackagedMatches
        matches={[match('Hannaford Eggs', 'Hannaford'), match('b')]}
      />,
    );
    expect(
      screen.getByText('Unlock it and 1 more with Tern Plus'),
    ).toBeTruthy();
  });

  it('shows nothing without a match', () => {
    render(<PackagedMatches matches={[]} />);
    expect(screen.toJSON()).toBeNull();
  });
});
