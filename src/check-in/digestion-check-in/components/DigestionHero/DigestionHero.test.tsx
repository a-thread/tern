import React from 'react';
import { render } from '@testing-library/react-native';

import { DigestionHero } from './DigestionHero';

describe('DigestionHero', () => {
  it('asks for a rating until one is picked', () => {
    const ui = render(<DigestionHero rating={null} />);
    expect(
      ui.getByText('Tap how it went', { includeHiddenElements: true }),
    ).toBeTruthy();
  });

  it("shows the picked rating's word", () => {
    const ui = render(<DigestionHero rating={5} />);
    expect(
      ui.getByText('Went great', { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});
