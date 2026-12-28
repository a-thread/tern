import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { useDayKey } from '@shared/hooks/useDayKey';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { useAnimatedNumber } from '@shared/hooks/useAnimatedNumber';
import type { RootStackParamList } from '../../navigation/types';
import { useSettings } from '../../domain/settings/SettingsContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import { useUnwellDays } from '../../domain/unwell-days/UnwellDaysContext';
import { useFood } from '../../domain/food/FoodContext';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useWaypoints } from '../../domain/waypoints/WaypointsContext';
import { useLastSeenTotal } from './hooks/useLastSeenTotal';
import {
  earnedOn,
  legFor,
  legProgress,
  stillOpen,
} from '../models/waypointSummary';
import { PopupCard, popup } from '@shared/components/PopupCard/PopupCard';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { gradients } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<RootStackParamList, 'Waypoints'>;

class CountUpTiming {
  /** When the count and the bar start, after the card has sprung in. */
  static readonly START_MS = 150;
  static readonly COUNT_MS = 900;
  static readonly LINE_STAGGER_MS = 60;
}

/** Counts up from the total the last time this was open. */
export default function WaypointsScreen({ route }: Props) {
  const s = useStyles();
  const { streak } = route.params;
  const { waypoints, events } = useWaypoints();
  const { settings } = useSettings();
  const { goalReachable, todayIsRest } = useActivity();
  const { todayIsUnwell } = useUnwellDays();
  // The food log follows the viewed day, so its skips only count while that's today.
  const food = useFood();
  const { isToday } = useViewedDay();
  const today = useDayKey();
  const { lastSeen, remember } = useLastSeenTotal();

  // Remember the total on the way out, for next time.
  const latest = useRef(waypoints);
  latest.current = waypoints;
  useEffect(() => () => remember(latest.current), [remember]);

  const { lines, total: todayTotal } = earnedOn(events, today);
  // Nothing is pressed on a rest or unwell day: it's a day off, not a day with things left to do.
  const open =
    todayIsRest || todayIsUnwell
      ? []
      : stillOpen(events, today, {
          goal: goalReachable,
          food: settings.trackFood,
          mood: settings.trackMood,
          water: settings.trackWater,
          movement: settings.trackMovement,
          skippedMeals: isToday ? food.skippedMeals : [],
        });
  // Where the count starts, fixed once read: the last total seen here, or (the first time)
  // the total before today's awards.
  const [start, setStart] = useState<number | null>(null);
  useEffect(() => {
    if (lastSeen === undefined || start !== null) return;
    setStart(
      Math.min(lastSeen ?? Math.max(waypoints - todayTotal, 0), waypoints),
    );
  }, [lastSeen, start, waypoints, todayTotal]);

  return (
    <PopupCard colors={gradients.waypoints}>
      <Text style={popup.label}>{t('journey.waypoints.waypointsSoFar')}</Text>
      {start === null ? (
        <Text style={popup.big}>{formatNumber(waypoints)}</Text>
      ) : (
        <CountTo from={start} to={waypoints} />
      )}
      <Text style={popup.label}>
        {streak > 0
          ? t('journey.waypoints.dayStreak', { count: streak })
          : t('journey.waypoints.everyStepCounts')}
      </Text>

      {lines.length ? (
        <View style={popup.section}>
          <Text style={popup.sectionTitle}>
            {t('journey.waypoints.today')}
            <Text style={popup.gold}>+{todayTotal}</Text>
          </Text>
          {lines.map((l, i) => (
            <FadeIn
              key={l.label}
              delay={
                CountUpTiming.START_MS + 50 + i * CountUpTiming.LINE_STAGGER_MS
              }
              style={popup.line}
            >
              <Text style={popup.lineText}>{l.label}</Text>
              <Text style={[popup.lineText, popup.gold]}>+{l.points}</Text>
            </FadeIn>
          ))}
        </View>
      ) : null}

      {open.length ? (
        <View style={popup.section}>
          <Text style={popup.sectionTitle}>
            {t('journey.waypoints.stillOpenToday')}
          </Text>
          <View style={s.pills}>
            {open.map((o) => (
              <Text
                key={o.label}
                style={s.pill}
              >{`${o.label} · +${o.points}`}</Text>
            ))}
          </View>
        </View>
      ) : null}

      {start === null ? null : (
        <Leg events={events} from={start} to={waypoints} />
      )}
    </PopupCard>
  );
}

/** The total, counting up from `from` to `to` once the card has sprung in. */
function CountTo({ from, to }: { from: number; to: number }) {
  const still = useReduceMotion();
  const [target, setTarget] = useState(still ? to : from);
  useEffect(() => {
    if (still) {
      setTarget(to);
      return;
    }
    const t = setTimeout(() => setTarget(to), CountUpTiming.START_MS);
    return () => clearTimeout(t);
  }, [to, still]);
  const shown = useAnimatedNumber(target, CountUpTiming.COUNT_MS);
  return <Text style={popup.big}>{formatNumber(shown)}</Text>;
}

/** The next stop, and a bar that fills from where it stood last time (the paler part). */
function Leg({
  events,
  from,
  to,
}: {
  events: Parameters<typeof legFor>[1];
  from: number;
  to: number;
}) {
  const s = useStyles();
  const still = useReduceMotion();
  const leg = legFor(to, events);
  const was = legProgress(leg, from);
  const now = legProgress(leg, to);
  const fill = useRef(new Animated.Value(still ? now : was)).current;

  useEffect(() => {
    if (still) {
      fill.setValue(now);
      return;
    }
    const anim = Animated.timing(fill, {
      toValue: now,
      duration: CountUpTiming.COUNT_MS,
      delay: CountUpTiming.START_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [now, still, fill]);

  const gained = to - from;
  return (
    <View style={popup.section}>
      <Text style={popup.sectionTitle}>{t('journey.waypoints.nextStop')}</Text>
      <View style={popup.line}>
        <Text style={popup.lineText}>{leg.next.name}</Text>
        <Text style={popup.soft}>
          {t('journey.waypoints.toGo', {
            waypoints: formatNumber(leg.next.waypoints - to),
          })}
        </Text>
      </View>
      <View style={s.bar}>
        <View style={[s.barWas, { width: `${was * 100}%` }]} />
        <Animated.View
          style={[
            s.barNow,
            {
              width: fill.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <Text style={popup.soft}>
        {gained > 0 ? (
          <>
            {t('journey.waypoints.sinceYouLastLooked')}{' '}
            <Text style={popup.gold}>+{formatNumber(gained)}</Text>
          </>
        ) : (
          `${leg.fromName} → ${leg.next.name}`
        )}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    pill: {
      fontSize: 11.5,
      color: 'rgba(255,255,255,0.9)',
      backgroundColor: 'rgba(255,255,255,0.12)',
      borderRadius: 12,
      paddingHorizontal: 10,
      paddingVertical: 4,
      overflow: 'hidden',
    },
    bar: {
      height: 6,
      borderRadius: 3,
      backgroundColor: 'rgba(255,255,255,0.18)',
      overflow: 'hidden',
      marginTop: 6,
      marginBottom: 5,
    },
    barWas: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      backgroundColor: 'rgba(242,200,136,0.35)',
    },
    barNow: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      backgroundColor: colors.sunLight,
      borderRadius: 3,
    },
  }),
);
