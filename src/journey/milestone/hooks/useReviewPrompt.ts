import { useEffect, useRef } from 'react';
import * as StoreReview from 'expo-store-review';

import {
  type LedgerEvent,
  WaypointSource,
} from '@/domain/waypoints/models/waypoint';

/** Asks for a store review as the card closes; the store decides whether to show it. */
export function useReviewPrompt(events: readonly LedgerEvent[]) {
  // Never right after a weigh-in, whatever the scale said.
  const afterWeighIn = useRef(false);
  afterWeighIn.current =
    events[events.length - 1]?.source === WaypointSource.Weight;

  useEffect(
    () => () => {
      if (afterWeighIn.current) return;
      StoreReview.isAvailableAsync()
        .then(async (available) => {
          if (available) await StoreReview.requestReview();
        })
        // A review is never worth an error.
        .catch(() => undefined);
    },
    [],
  );
}
