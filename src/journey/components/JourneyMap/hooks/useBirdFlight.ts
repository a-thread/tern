import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { MapLayout } from '../models/mapLayout';

/** The tern's flight along the route to `target`; `birdIndex` is where it is, ~30 times a second. */
export function useBirdFlight({
  target,
  replayKey,
  still,
}: {
  target: number;
  replayKey: number;
  still: boolean;
}) {
  const travel = useRef(new Animated.Value(still ? target : 0)).current;
  const [birdIndex, setBirdIndex] = useState(still ? target : 0);

  useEffect(() => {
    // With Reduce Motion on the tern sits where it belongs, with no flight.
    if (still) {
      travel.setValue(target);
      setBirdIndex(target);
      return;
    }
    let lastAt = 0;
    const id = travel.addListener(({ value }) => {
      // Each update re-renders the map, so not on every animation frame.
      const now = Date.now();
      if (now - lastAt < MapLayout.BIRD_UPDATE_MS) return;
      lastAt = now;
      setBirdIndex(value);
    });
    travel.setValue(0);
    Animated.timing(travel, {
      toValue: target,
      duration: MapLayout.FLIGHT_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      // Land exactly on the spot (the last throttled frame may be a touch short).
      if (finished) setBirdIndex(target);
    });
    return () => {
      travel.removeListener(id);
      travel.stopAnimation();
    };
  }, [target, replayKey, still, travel]);

  return { travel, birdIndex };
}
