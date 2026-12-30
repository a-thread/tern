import { useEffect, useRef, useState } from 'react';

import type {
  SearchPage,
  SearchResult,
} from '@/domain/food/sources/searchResult';
import { SearchPhase, type SearchState } from './useFoodSearch';

type Loaded = {
  query: string;
  results: SearchResult[];
  more: SearchPage['more'];
  loading: boolean;
  failed: boolean;
};

const none: SearchResult[] = [];

/** The packaged pages after the first for the query on screen, one per `load`. */
export function useMorePackaged(query: string, first: SearchState) {
  const [state, setState] = useState<Loaded | null>(null);
  const request = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      request.current?.abort();
      request.current = null;
      setState(null);
    },
    [query],
  );

  const loaded = state?.query === query ? state : null;
  const firstMore =
    first.status === SearchPhase.Done && first.query === query
      ? first.more
      : null;
  const next = loaded ? loaded.more : firstMore;

  const load = async () => {
    if (!next || request.current) return;
    const ctrl = new AbortController();
    request.current = ctrl;
    const results = loaded?.results ?? none;
    const now = { query, results, more: next, failed: false };
    setState({ ...now, loading: true });
    try {
      const page = await next(ctrl.signal);
      if (ctrl.signal.aborted) return;
      setState({
        ...now,
        results: [...results, ...page.results],
        more: page.more,
        loading: false,
      });
    } catch {
      if (ctrl.signal.aborted) return;
      setState({ ...now, loading: false, failed: true });
    }
    request.current = null;
  };

  return {
    results: loaded?.results ?? none,
    hasNext: !!next,
    loading: !!loaded?.loading,
    failed: !!loaded?.failed,
    load,
  };
}
