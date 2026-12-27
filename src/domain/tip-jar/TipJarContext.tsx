import React, { useCallback, useMemo, useState } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useLoader } from '@shared/hooks/useLoader';
import {
  sortTips,
  type TipOption,
  type TipResult,
} from '../subscription/models/subscription';
import type { TipJarRepository } from './tipJar.repository';

type TipJarContextValue = {
  /** The tip jar's amounts, smallest first; empty when the store has none. */
  tips: TipOption[];
  /** Leaves a tip: paid, backed out of, or waiting on the payment. Throws if the store failed. */
  tip: (id: string) => Promise<TipResult>;
};

const [TipJarContext, useTipJar] = createRequiredContext<TipJarContextValue>(
  'useTipJar',
  'TipJarProvider',
);
export { useTipJar };

export function TipJarProvider({
  repo,
  children,
}: {
  repo: TipJarRepository;
  children: React.ReactNode;
}) {
  const [tips, setTips] = useState<TipOption[]>([]);
  useLoader(
    useCallback(
      () =>
        repo.tips().catch((e) => {
          // No tip jar is just no tip jar.
          console.warn('Could not load the tip jar', e);
          return [];
        }),
      [repo],
    ),
    (jar) => setTips(sortTips(jar)),
    'Could not load the tip jar',
  );
  const tip = useCallback((id: string) => repo.tip(id), [repo]);
  const value = useMemo(() => ({ tips, tip }), [tips, tip]);
  return (
    <TipJarContext.Provider value={value}>{children}</TipJarContext.Provider>
  );
}
