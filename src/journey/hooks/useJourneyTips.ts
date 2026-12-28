import { useRef } from 'react';
import type { HostInstance } from 'react-native';

import { useTips } from '@shared/hooks/useTips';
import { Tip, Tips } from '../../domain/settings/models/onboarding';
import { journeyTipText } from '../models/journeyTips';

/** Lets the tern finish flying in before a tip points at the map. */
const SETTLE_MS = 2000;

/** Pass `mapRefs` to `JourneyMap`, which holds what they point at. */
export function useJourneyTips({
  rootRef,
}: {
  rootRef: React.RefObject<HostInstance | null>;
}) {
  const zoom = useRef<HostInstance>(null);
  const view = useRef<HostInstance>(null);
  const map = useRef<HostInstance>(null);

  const tips = useTips({
    group: Tips.JOURNEY,
    relevant: Tips.JOURNEY,
    anchors: {
      [Tip.MapZoom]: zoom,
      [Tip.MapView]: view,
      [Tip.MapStops]: map,
    },
    rootRef,
    ready: true,
    settleMs: SETTLE_MS,
  });

  return {
    mapRefs: { zoom, view, map },
    ...tips,
    text: tips.shown ? journeyTipText(tips.shown.tip) : null,
  };
}
