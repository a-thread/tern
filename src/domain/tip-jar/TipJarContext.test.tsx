import React from 'react';
import { renderHook, waitFor } from '@testing-library/react-native';

import { createMemoryTipJarRepository } from './tipJar.repository';
import { TipJarProvider, useTipJar } from './TipJarContext';

it('loads the tip jar smallest first', async () => {
  const repo = createMemoryTipJarRepository();
  const { result } = renderHook(() => useTipJar(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <TipJarProvider repo={repo}>{children}</TipJarProvider>
    ),
  });
  await waitFor(() => expect(result.current.tips.length).toBe(3));
  expect(result.current.tips.map((t) => t.price)).toEqual([
    '$2.99',
    '$4.99',
    '$9.99',
  ]);
});
