import { useCallback, useEffect, useState } from 'react';

import { FoodApiErrorKind, FoodApiError } from '@/domain/food/sources/http';
import { searchProducts } from '../../sources/openFoodFacts';
import { searchUsda } from '@/domain/food/sources/usda';
import type { SearchResult } from '@/domain/food/sources/searchResult';

/** When food search starts looking. */
export class FoodSearch {
  static readonly DEBOUNCE_MS = 400;

  static readonly MIN_CHARS = 2;
}
const CACHE_MAX = 60;

/** `results` keeps the last answer while a newer search runs, so the list never empties. */
export enum SearchPhase {
  Idle = 'idle',
  Loading = 'loading',
  Done = 'done',
  Error = 'error',
}

export type SearchState =
  | { status: SearchPhase.Idle }
  | {
      status: SearchPhase.Loading;
      results: SearchResult[];
      query: string | null;
    }
  | { status: SearchPhase.Done; results: SearchResult[]; query: string }
  | {
      status: SearchPhase.Error;
      kind: FoodApiErrorKind;
      results: SearchResult[];
      query: string | null;
    };

/** A food database to search: `key` keeps each source's cached queries apart. */
export type SearchSource = {
  key: string;
  search: (query: string, signal?: AbortSignal) => Promise<SearchResult[]>;
};

export const offSource: SearchSource = {
  key: 'off',
  search: (q, signal) => searchProducts(q, signal),
};
/** Open Food Facts without the slow all-languages retry, for when other sources already found something. */
export const offOwnLanguageSource: SearchSource = {
  key: 'off-own',
  search: (q, signal) => searchProducts(q, signal, { fallback: false }),
};
export const usdaSource: SearchSource = {
  key: 'usda',
  search: (q, signal) => searchUsda(q, signal),
};

// Recent queries, so going back and forth doesn't re-hit the network.
const cache = new Map<string, SearchResult[]>();
const remember = (k: string, v: SearchResult[]) => {
  cache.delete(k);
  cache.set(k, v);
  if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value as string);
};

/** Clears remembered searches (used by tests). */
export const clearSearchCache = () => cache.clear();

const lastResults = (
  s: SearchState,
): { results: SearchResult[]; query: string | null } =>
  s.status === SearchPhase.Idle
    ? { results: [], query: null }
    : { results: s.results, query: s.query };

/** Debounced and cancellable; call once per source so one failing doesn't hide another. */
export function useFoodSearch(
  query: string,
  enabled = true,
  source: SearchSource = offSource,
) {
  const [state, setState] = useState<SearchState>({ status: SearchPhase.Idle });
  const [attempt, setAttempt] = useState(0);
  const q = query.trim();
  const active = enabled && q.length >= FoodSearch.MIN_CHARS;
  const cacheKey = `${source.key}:${q.toLowerCase()}`;

  useEffect(() => {
    if (!active) {
      setState({ status: SearchPhase.Idle });
      return;
    }
    const cached = cache.get(cacheKey);
    if (cached) {
      setState({ status: SearchPhase.Done, results: cached, query: q });
      return;
    }

    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      setState((s) => ({ status: SearchPhase.Loading, ...lastResults(s) }));
      try {
        const results = await source.search(q, ctrl.signal);
        if (ctrl.signal.aborted) return;
        remember(cacheKey, results);
        setState({ status: SearchPhase.Done, results, query: q });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setState((s) => ({
          status: SearchPhase.Error,
          kind: e instanceof FoodApiError ? e.kind : FoodApiErrorKind.Network,
          ...lastResults(s),
        }));
      }
    }, FoodSearch.DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
    // `source` is a module-level constant per database.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, q, cacheKey, attempt]);

  const retry = useCallback(() => {
    cache.delete(cacheKey);
    setAttempt((n) => n + 1);
  }, [cacheKey]);

  return { state, retry };
}
