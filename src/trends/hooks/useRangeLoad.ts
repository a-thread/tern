import { useState } from 'react';

import type { TrendRange } from '@shared/models/trendRange';
import { LoadState, useFocusLoad } from './useFocusLoad';

/**
 * A card's history for `range`. Until a newly picked range is read, `loaded` keeps the last one
 * and names its range, so a figure is never shown under another range's words.
 */
export function useRangeLoad<T>(
  range: TrendRange,
  load: () => Promise<T>,
  deps: React.DependencyList,
  warning: string,
) {
  const [loaded, setLoaded] = useState<{ range: TrendRange; data: T } | null>(
    null,
  );
  // A failure belongs to the range it was for, not to the one picked after it.
  const [failedRange, setFailedRange] = useState<TrendRange | null>(null);
  const { state, retry } = useFocusLoad(
    load,
    (data) => setLoaded({ range, data }),
    [range, ...deps],
    warning,
    () => setFailedRange(range),
  );
  const failed = state === LoadState.Failed && failedRange === range;
  return {
    loaded,
    failed,
    /** The first read, or a newly picked range's; not a refresh of what's already shown. */
    loading: !failed && loaded?.range !== range,
    retry,
  };
}
