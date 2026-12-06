import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { commonFoodNamesFor } from '@shared/i18n/content';
import { Language } from '@shared/i18n/i18n';
import type { CommonFoodsRepository } from './commonFoods.repository';
import {
  buildCommonIndex,
  emptyCommonIndex,
  inLanguage,
  type CommonFood,
  type CommonFoodIndex,
} from './models/commonFoods';

/** The list in the app's language, ready to search; it's stored in English. */
const indexOf = (foods: CommonFood[]) =>
  buildCommonIndex(inLanguage(foods, commonFoodNamesFor(Language.current)));

type CommonFoodsContextValue = {
  /** The list, ready to search. Empty until a copy is loaded. */
  index: CommonFoodIndex;
  /** The version on the phone, or null before the first download. */
  version: string | null;
};

const [CommonFoodsContext, useCommonFoods] =
  createRequiredContext<CommonFoodsContextValue>(
    'useCommonFoods',
    'CommonFoodsProvider',
  );
export { useCommonFoods };

/** Where the downloaded list is kept between launches. */
export const COMMON_FOODS_KEY = 'tern.commonFoods';

type Stored = { version: string; foods: CommonFood[] };

const isStored = (v: unknown): v is Stored =>
  !!v &&
  typeof (v as Stored).version === 'string' &&
  Array.isArray((v as Stored).foods);

/** Uses the cached copy at once, refreshing only when the version changed. Never blocks the app. */
export function CommonFoodsProvider({
  repo,
  children,
}: {
  repo: CommonFoodsRepository;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<CommonFoodsContextValue>({
    index: emptyCommonIndex,
    version: null,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (repo.inApp) {
        try {
          const [version, foods] = await Promise.all([
            repo.version(),
            repo.loadAll(),
          ]);
          if (!cancelled) setState({ version, index: indexOf(foods) });
        } catch (e) {
          console.warn('Could not load the common foods', e);
        }
        return;
      }
      let have: string | null = null;
      try {
        const raw = await AsyncStorage.getItem(COMMON_FOODS_KEY);
        const stored: unknown = raw ? JSON.parse(raw) : null;
        if (isStored(stored)) {
          have = stored.version;
          if (!cancelled)
            setState({
              version: stored.version,
              index: indexOf(stored.foods),
            });
        }
      } catch (e) {
        console.warn('Could not read the saved common foods', e);
      }
      try {
        const version = await repo.version();
        if (cancelled || !version || version === have) return;
        const foods = await repo.loadAll();
        if (cancelled) return;
        setState({ version, index: indexOf(foods) });
        await AsyncStorage.setItem(
          COMMON_FOODS_KEY,
          JSON.stringify({ version, foods } satisfies Stored),
        );
      } catch (e) {
        console.warn('Could not update the common foods', e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [repo]);

  const value = useMemo(() => state, [state]);
  return (
    <CommonFoodsContext.Provider value={value}>
      {children}
    </CommonFoodsContext.Provider>
  );
}
