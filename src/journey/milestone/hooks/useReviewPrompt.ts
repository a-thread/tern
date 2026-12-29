import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

import {
  type LedgerEvent,
  WaypointSource,
} from '@/domain/waypoints/models/waypoint';

class ReviewAsk {
  static readonly KEY = 'tern:review:last-asked';
  // The store never says how someone answered, so a "no" and no sheet wait alike.
  static readonly WAIT_MS = 365 * 24 * 60 * 60 * 1000;
}

async function askForReview() {
  const raw = await AsyncStorage.getItem(ReviewAsk.KEY);
  if (raw !== null && Date.now() - Number(raw) < ReviewAsk.WAIT_MS) return;
  if (!(await StoreReview.isAvailableAsync())) return;
  await StoreReview.requestReview();
  await AsyncStorage.setItem(ReviewAsk.KEY, String(Date.now()));
}

/** Asks for a store review as the card closes; the store decides whether to show it. */
export function useReviewPrompt(events: readonly LedgerEvent[]) {
  // Never right after a weigh-in. Awards carry only a day, so any on the latest one counts.
  const latestDay = events.reduce((d, e) => (e.day > d ? e.day : d), '');
  const afterWeighIn = useRef(false);
  afterWeighIn.current = events.some(
    (e) => e.day === latestDay && e.source === WaypointSource.Weight,
  );

  useEffect(
    () => () => {
      if (afterWeighIn.current) return;
      // A review is never worth an error.
      askForReview().catch(() => undefined);
    },
    [],
  );
}
