import { useEffect, useRef, useState } from 'react';
import type { HostInstance } from 'react-native';
import { useIsFocused } from '@react-navigation/native';

import { useSettings } from '../../domain/settings/SettingsContext';
import type { Tip } from '../../domain/settings/models/onboarding';
import { measureInWindow, type Rect } from '../utils/measureInWindow';
import { useWindowOrigin } from '../state/WindowOriginContext';

/** How long to wait for a position before showing the tip unpointed. */
const MEASURE_WAIT_MS = 1000;

export type ShownTip = {
  tip: Tip;
  /** From the top-left of the screen. Null when the anchor can't be found; the tip then stands alone. */
  rect: Rect | null;
  /** 1-based, among the tips that apply right now. */
  position: number;
  total: number;
};

/**
 * One at a time, in order; irrelevant ones are skipped and can show another day. Waits for the
 * wizard, focus and `ready`; `settleMs` lets the screen animate in before the first measures.
 */
export function useTips({
  group,
  relevant,
  anchors,
  rootRef,
  outside = [],
  ready,
  settleMs = 600,
}: {
  /** All of this screen's tips, so "Skip tips" can settle them all. */
  group: readonly Tip[];
  relevant: readonly Tip[];
  anchors: Partial<Record<Tip, React.RefObject<HostInstance | null>>>;
  /** The screen's root view, to tell whether an anchor is on screen. */
  rootRef: React.RefObject<HostInstance | null>;
  /** Anchored outside the screen's root (the tab bar). */
  outside?: readonly Tip[];
  ready: boolean;
  settleMs?: number;
}) {
  const { settings, updateSettings } = useSettings();
  const { onboarding } = settings;
  const isFocused = useIsFocused();
  const windowOrigin = useWindowOrigin();
  const [shown, setShown] = useState<ShownTip | null>(null);
  // Whether a tip has shown since the screen came into view, so the next needn't settle again.
  const running = useRef(false);

  const pending = relevant.filter((t) => !onboarding.tipsSeen.includes(t));
  const active =
    onboarding.wizardDone && isFocused && ready && pending.length > 0;
  const pendingKey = pending.join();

  useEffect(() => {
    if (!active) {
      setShown(null);
      running.current = false;
      return;
    }
    let cancelled = false;
    const timer = setTimeout(
      async () => {
        const tip = pending[0];
        const anchor = anchors[tip];
        const [root, r, origin] = await Promise.all([
          orNullAfter(measureInWindow(rootRef), MEASURE_WAIT_MS),
          anchor
            ? orNullAfter(measureInWindow(anchor), MEASURE_WAIT_MS)
            : Promise.resolve(null),
          windowOrigin
            ? orNullAfter(measureInWindow(windowOrigin), MEASURE_WAIT_MS)
            : Promise.resolve(null),
        ]);
        // Without the app root (tests) there's nothing to shift by; with one we couldn't
        // measure, any guess could point a status bar off, so don't point at all.
        const shift = windowOrigin ? origin : { x: 0, y: 0 };
        if (!shift && __DEV__)
          console.warn(
            `Tip "${tip}" shown without pointing: the app root's position couldn't be measured`,
            { origin },
          );
        const y = r && root ? r.y - root.y : -1;
        // Not on screen (missing or scrolled away): show without pointing.
        const onScreen = outside.includes(tip)
          ? r !== null && r.height > 0
          : r !== null &&
            root !== null &&
            y >= 0 &&
            y + r.height <= root.height;
        if (!onScreen && __DEV__)
          console.warn(`Tip "${tip}" shown without pointing`, {
            root,
            anchor: r,
          });
        if (cancelled) return;
        running.current = true;
        setShown({
          tip,
          rect:
            onScreen && r && shift
              ? { ...r, x: r.x - shift.x, y: r.y - shift.y }
              : null,
          position: relevant.indexOf(tip) + 1,
          total: relevant.length,
        });
      },
      running.current ? 0 : settleMs,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `pendingKey` stands for `pending` (and so `relevant`); anchors are stable refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, pendingKey]);

  // Closing the overlay between tips dismisses and re-presents a modal, which is slow,
  // so the current tip stays up until the next one replaces it.
  const markSeen = (tips: readonly Tip[], keepOpen = false) => {
    if (!keepOpen) setShown(null);
    updateSettings({
      onboarding: {
        ...onboarding,
        tipsSeen: [...new Set([...onboarding.tipsSeen, ...tips])],
      },
    });
  };

  return {
    shown,
    gotIt: () => shown && markSeen([shown.tip], pending.length > 1),
    skipAll: () => markSeen(group),
  };
}

/** Settles with null after `ms`, so a measure that never calls back can't hold the tip. */
function orNullAfter<T>(p: Promise<T | null>, ms: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([p, late]).finally(() => clearTimeout(timer));
}
