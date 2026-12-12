import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';

import { TrendRange } from '../../../../models/trendRange';
import { DigestionForecast } from './DigestionForecast';

const slots = [
  { key: '2026-03-09', rating: 5 },
  { key: '2026-03-10', rating: null },
];

describe('DigestionForecast', () => {
  it("draws each day's weather for a week and says it when tapped", () => {
    const ui = render(
      <DigestionForecast slots={slots} range={TrendRange.Week} />,
    );
    ui.getByText('[weather-sunny]', { includeHiddenElements: true });
    fireEvent.press(ui.getByLabelText('Mar 10 · nothing logged'));
    ui.getByText('Mar 10 · nothing logged');
  });

  it('draws bars for longer ranges', () => {
    const ui = render(
      <DigestionForecast slots={slots} range={TrendRange.Month} />,
    );
    ui.getByLabelText('Mar 9 · rated 5.0');
    expect(
      ui.queryByText('[weather-sunny]', { includeHiddenElements: true }),
    ).toBeNull();
  });
});
