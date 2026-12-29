import React, { createContext, useContext, useState } from 'react';

import { TrendRange } from '../models/trendRange';

type Choice = [TrendRange, (range: TrendRange) => void];

// Optional: without the provider (tests), each caller keeps its own choice.
const TrendRangeContext = createContext<Choice | null>(null);

/** The period picked on Trends, which the weigh-in screen follows too. */
export function TrendRangeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const choice = useState(TrendRange.Month);
  return (
    <TrendRangeContext.Provider value={choice}>
      {children}
    </TrendRangeContext.Provider>
  );
}

export function useTrendRange(): Choice {
  const own = useState(TrendRange.Month);
  return useContext(TrendRangeContext) ?? own;
}
