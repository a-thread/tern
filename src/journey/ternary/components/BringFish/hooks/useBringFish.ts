import { useCallback, useRef, useState } from 'react';
import { Dimensions, type HostInstance } from 'react-native';
import * as Haptics from 'expo-haptics';

import { useToast } from '@shared/state/ToastContext';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { useWaterSplash } from '@shared/components/WaterSplashLayer/WaterSplashLayer';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { fishBroughtTo } from '@/domain/ternary/models/ternary';
import type { Point } from '../components/LeapingFish/LeapingFish';
import { launchPoint } from '../components/LeapingFish/models/launchPoint';
import { t } from '@shared/i18n/i18n';

type Friend = { userId: string; name: string };
export type Leap = Friend & { from: Point; to: Point };

/** The fish's way, in the room's coordinates: from below the screen to the badge's centre. */
const leapInto = (
  room: HostInstance,
  badge: HostInstance,
  done: (from: Point, to: Point) => void,
) =>
  room.measureInWindow((rx, ry, rw) =>
    badge.measureInWindow((x, y, w, h) => {
      const to = { x: x - rx + w / 2, y: y - ry + h / 2 };
      const screen = Dimensions.get('window').height;
      done(launchPoint(to, { top: ry, width: rw }, screen), to);
    }),
  );

/**
 * Bringing a fish: once the server has it, the fish leaps up from below the screen to the friend's badge,
 * which hops and splashes as it lands, with a "done" tap and a toast. Reduce Motion keeps the
 * tap and the toast.
 */
export function useBringFish() {
  const { ternary, bringFish } = useTernary();
  const toast = useToast();
  const still = useReduceMotion();
  const splash = useWaterSplash();
  const room = useRef<HostInstance>(null);
  const badges = useRef(new Map<string, HostInstance>());
  const [busy, setBusy] = useState(false);
  const [leap, setLeap] = useState<Leap | null>(null);
  // Who a fish is on its way to and their count at the tap, held until it lands: the server counts it first.
  const [inFlight, setInFlight] = useState<{
    userId: string;
    brought: number;
  } | null>(null);
  const [catches, setCatches] = useState<Record<string, number>>({});

  const badgeRef = useCallback(
    (userId: string) => (node: HostInstance | null) => {
      if (node) badges.current.set(userId, node);
      else badges.current.delete(userId);
    },
    [],
  );

  const land = ({ userId, name }: Friend) => {
    setLeap(null);
    setInFlight(null);
    setCatches((c) => ({ ...c, [userId]: (c[userId] ?? 0) + 1 }));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
    if (!still) splash?.splash(badges.current.get(userId) ?? null, false);
    toast.show(t('journey.useBringFish.youBroughtAFish', { name }));
  };

  const bring = async (friend: Friend) => {
    if (busy || leap) return;
    setBusy(true);
    setInFlight({
      userId: friend.userId,
      brought: ternary ? fishBroughtTo(ternary, friend.userId) : 0,
    });
    try {
      await bringFish(friend.userId);
    } catch (e) {
      setInFlight(null);
      console.warn('Could not bring a fish', e);
      toast.show(t('journey.useBringFish.couldntBringThatFish'));
      return;
    } finally {
      setBusy(false);
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const r = room.current;
    const badge = badges.current.get(friend.userId);
    if (still || !r || !badge) return land(friend);
    leapInto(r, badge, (from, to) => setLeap({ ...friend, from, to }));
  };

  return {
    room,
    badgeRef,
    busy: busy || !!leap,
    leap,
    inFlight,
    catches,
    bring,
    land,
  };
}
