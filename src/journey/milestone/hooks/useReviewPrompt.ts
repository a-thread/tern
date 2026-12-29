import { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

import type { LedgerEvent } from '@/domain/waypoints/models/waypoint';
import { stillWaiting, weighedInLately } from '../models/reviewAsk';

const LAST_ASKED_KEY = 'tern:review:last-asked';

async function askForReview() {
  const lastAsked = await AsyncStorage.getItem(LAST_ASKED_KEY);
  if (stillWaiting(lastAsked, Date.now())) return;
  if (!(await StoreReview.isAvailableAsync())) return;
  // Saved first: on Android the request only settles once the sheet is gone.
  await AsyncStorage.setItem(LAST_ASKED_KEY, String(Date.now()));
  try {
    await StoreReview.requestReview();
  } catch (e) {
    await AsyncStorage.removeItem(LAST_ASKED_KEY);
    throw e;
  }
}

/** Asks for a store review as the card closes; the store decides whether to show it. */
export function useReviewPrompt(events: readonly LedgerEvent[]) {
  // Never right after a weigh-in, whatever the scale said.
  const afterWeighIn = useRef(false);
  afterWeighIn.current = weighedInLately(events);

  useEffect(
    () => () => {
      if (afterWeighIn.current) return;
      // A review is never worth an error.
      askForReview().catch(() => undefined);
    },
    [],
  );
}
