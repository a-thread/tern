import React, { useEffect, useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import Flock from '@shared/components/Flock/Flock';
import { QuietSkies } from '@shared/components/Flock/models/quietSkies';
import TernMark from '@shared/components/TernMark/TernMark';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import type { RootStackParamList } from '../../navigation/types';
import { useWaypoints } from '../../domain/waypoints/WaypointsContext';
import {
  latestMilestone,
  Milestones,
} from '../../domain/waypoints/models/milestone';
import { daysWithWaypoints } from '../../domain/waypoints/models/waypoint';
import { legFor, routeFraction } from '../models/waypointSummary';
import WaypointBurst from '@shared/components/WaypointBurst/WaypointBurst';
import { RouteStrip } from './components/RouteStrip/RouteStrip';
import { useReviewPrompt } from './hooks/useReviewPrompt';
import { SendPostcard } from '../components/SendPostcard/SendPostcard';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import {
  PopupCardSize,
  PopupCard,
  popup,
} from '@shared/components/PopupCard/PopupCard';
import { gradients } from '@shared/theme';
import { useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

type Props = NativeStackScreenProps<RootStackParamList, 'Milestone'>;

class MilestoneMark {
  static readonly MARK = 64;
  /** The mark's centre on the card (its top padding plus half the mark), where the feathers burst. */
  static readonly MARK_CENTRE = {
    x: PopupCardSize.CARD_WIDTH / 2,
    y: 22 + MilestoneMark.MARK / 2,
  };
}

/** The moment, in ms: feathers and mark, then the flight, then the words once the bird lands. */
class Timing {
  static readonly BURST = 100;
  static readonly FLIGHT = 600;
  static readonly NAME = 1900;
  static readonly STORY = 2300;
}

/** Once per stop (`useMilestoneReward`). */
export default function MilestoneScreen({ route }: Props) {
  const { colors } = useTheme();
  const still = useReduceMotion();
  const { waypoints, events } = useWaypoints();
  const stop = latestMilestone(route.params.waypoints);
  useReviewPrompt(events);
  const [burst, setBurst] = useState(false);
  const markScale = useRef(new Animated.Value(still ? 1 : 0.3)).current;

  useEffect(() => {
    if (still) return;
    const t = setTimeout(() => setBurst(true), Timing.BURST);
    Animated.spring(markScale, {
      toValue: 1,
      friction: 5,
      tension: 90,
      delay: Timing.BURST,
      useNativeDriver: true,
    }).start();
    return () => clearTimeout(t);
  }, [still, markScale]);

  if (!stop) return null;
  const index = Milestones.STOPS.findIndex((s) => stop.id.endsWith(`-${s.id}`));
  const to = routeFraction(stop.waypoints);
  const from =
    index > 0
      ? Milestones.STOPS[index - 1].waypoints / Milestones.MIGRATION_LENGTH
      : 0;
  const next = legFor(Math.max(waypoints, stop.waypoints), events).next;
  const days = daysWithWaypoints(events);

  return (
    <PopupCard
      colors={gradients.journey}
      sky={<Flock groups={QuietSkies.AROUND_CARD} />}
      overlay={
        burst ? (
          <WaypointBurst
            id={stop.waypoints}
            origin={MilestoneMark.MARK_CENTRE}
            target={MilestoneMark.MARK_CENTRE}
            onArrive={() => {}}
            onDone={() => setBurst(false)}
          />
        ) : null
      }
    >
      <Animated.View style={{ transform: [{ scale: markScale }] }}>
        <TernMark size={MilestoneMark.MARK} color={colors.sunLight} />
      </Animated.View>

      <FadeIn
        delay={Timing.NAME}
        style={{ alignItems: 'center', marginTop: 6 }}
      >
        <Text style={popup.label}>
          {stop.lap > 1
            ? t('journey.milestone.milestoneReachedMigration', {
                lap: stop.lap,
              })
            : t('journey.milestone.milestoneReached')}
        </Text>
        <Text style={popup.title} accessibilityRole='header'>
          {stop.name}
        </Text>
        <Text style={popup.label}>
          {days > 0
            ? t('journey.milestone.waypointsDaysOfShowing', {
                count: days,
                waypoints: formatNumber(stop.waypoints),
              })
            : t('journey.milestone.waypoints', {
                waypoints: formatNumber(stop.waypoints),
              })}
        </Text>
      </FadeIn>

      <RouteStrip from={from} to={to} delay={Timing.FLIGHT} />

      <FadeIn
        delay={Timing.STORY}
        style={{ alignItems: 'center', alignSelf: 'stretch' }}
      >
        <Text
          style={[
            popup.lineText,
            {
              textAlign: 'center',
              marginTop: 10,
              lineHeight: 19,
              fontStyle: 'italic',
            },
          ]}
        >
          {stop.note}
        </Text>
        <View style={[popup.section, { alignItems: 'center' }]}>
          <Text style={popup.sectionTitle}>
            {t('journey.milestone.nextStop')}
          </Text>
          <Text style={popup.lineText}>
            {t('journey.milestone.toGo', {
              name: next.name,
              waypoints: formatNumber(Math.max(next.waypoints - waypoints, 0)),
            })}
          </Text>
        </View>
        <SendPostcard stopId={stop.id} name={stop.name} />
      </FadeIn>
    </PopupCard>
  );
}
