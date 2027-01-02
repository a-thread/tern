import React, { useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  View,
  Text,
  StyleSheet,
  type HostInstance,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, space, gradients } from '@shared/theme';
import type { ColorToken } from '@shared/theme/palette';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  Group,
  GroupLabel,
  Row,
  IconBadge,
  Card,
  ProgressBar,
  Icon,
  InfoDot,
} from '@shared/components/ui';
import { useRootNavigation } from '../navigation/useAppNavigation';
import { JourneyMap } from './components/JourneyMap/JourneyMap';
import { TrailLink } from './components/TrailLink/TrailLink';
import { useJourneyTips } from './hooks/useJourneyTips';
import { useLightStatusBar } from './hooks/useLightStatusBar';
import { useWideLayout } from './hooks/useWideLayout';
import { TipOverlay } from '@shared/components/TipOverlay/TipOverlay';
import { useReplayOnFocus } from '@shared/hooks/useReplayOnFocus';
import { usePullToRefresh } from '@shared/hooks/usePullToRefresh';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { AnimatedNumber } from '@shared/components/AnimatedNumber/AnimatedNumber';
import {
  TabHeader,
  TabHeaderTone,
} from '@shared/components/TabHeader/TabHeader';
import { formatShortDate, monthName } from '@shared/utils/date';
import {
  daysWithWaypoints,
  WaypointSource,
} from '../domain/waypoints/models/waypoint';
import { earnableRules } from './models/earnableRules';
import { useActivity } from '../domain/activity/ActivityContext';
import {
  migrationProgress,
  milestonesFor,
} from '../domain/waypoints/models/milestone';
import { useSettings } from '../domain/settings/SettingsContext';
import { useWaypoints } from '../domain/waypoints/WaypointsContext';
import { useTernary } from '../domain/ternary/TernaryContext';
import { TernaryCard } from './components/TernaryCard/TernaryCard';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

class JourneyStyles {
  static readonly MILESTONE_COLORS = [
    'glacierFill',
    'violetFill',
    'auroraFill',
  ] as const;
  /** The badge colors for each way of earning, matching the feature it comes from. */
  static readonly RULE_STYLE: Record<
    WaypointSource,
    { bg: ColorToken; fg: ColorToken }
  > = {
    [WaypointSource.Steps]: { bg: 'glacierTint', fg: 'glacierDeep' },
    [WaypointSource.Meals]: { bg: 'kelpTint', fg: 'kelp' },
    [WaypointSource.Breakfast]: { bg: 'kelpTint', fg: 'kelp' },
    [WaypointSource.Lunch]: { bg: 'kelpTint', fg: 'kelp' },
    [WaypointSource.Dinner]: { bg: 'kelpTint', fg: 'kelp' },
    [WaypointSource.Water]: { bg: 'waterTint', fg: 'water' },
    [WaypointSource.Weight]: { bg: 'waterTint', fg: 'water' },
    [WaypointSource.Mood]: { bg: 'violetTint', fg: 'violet' },
    [WaypointSource.Medication]: { bg: 'coralTint', fg: 'coral' },
    [WaypointSource.Rest]: { bg: 'driftwoodTint', fg: 'driftwood' },
    [WaypointSource.Streak]: { bg: 'sunTint', fg: 'sunDeep' },
    [WaypointSource.Movement]: { bg: 'glacierTint', fg: 'glacierDeep' },
    [WaypointSource.Arrival]: { bg: 'auroraTint', fg: 'aurora' },
  };
}

export default function JourneyScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useRootNavigation();
  const { waypoints, events, reload } = useWaypoints();
  const refreshControl = usePullToRefresh([reload]);
  const scrollY = useRef(new Animated.Value(0)).current;
  const rootRef = useRef<HostInstance>(null);
  const tips = useJourneyTips({ rootRef });
  useLightStatusBar();
  const wide = useWideLayout();
  const days = daysWithWaypoints(events);
  const { settings } = useSettings();
  const { goalReachable } = useActivity();
  const { ternary, hidden: ternaryHidden } = useTernary();

  // Redraw the route when Journey comes into view the first time, when the total changes or after a minute away.
  const replayKey = useReplayOnFocus(waypoints);
  const milestones = useMemo(
    () => milestonesFor(waypoints, events),
    [waypoints, events],
  );
  const reached = milestones.filter((m) => m.reached);
  const next = milestones.find((m) => !m.reached);
  const prev = reached[reached.length - 1];

  const spanStart = prev?.waypoints ?? 0;
  const spanEnd = next?.waypoints ?? waypoints;
  const progress = (waypoints - spanStart) / Math.max(spanEnd - spanStart, 1);
  const migration = migrationProgress(waypoints);
  const firstDay = events.length
    ? events.reduce((a, e) => (e.day < a ? e.day : a), events[0].day)
    : null;

  let eyebrow: string = t('journey.journey.yourRoute');
  if (migration.lap > 1)
    eyebrow = t('journey.journey.migration', { lap: migration.lap });
  else if (firstDay)
    eyebrow = t('journey.journey.since', { monthName: monthName(firstDay) });

  return (
    <View
      ref={rootRef}
      collapsable={false}
      style={[s.root, wide && s.rootWide]}
      testID='journey'
    >
      <LinearGradient
        colors={[...gradients.journey]}
        style={[s.hero, wide && s.column, { paddingTop: insets.top + 8 }]}
      >
        <TabHeader
          eyebrow={eyebrow}
          title={t('journey.journey.journey')}
          tone={TabHeaderTone.OnDark}
          style={s.heroHeader}
        />

        <View style={wide && s.heroBody}>
          <JourneyMap
            progress={migration.progress}
            lap={migration.lap}
            replayKey={replayKey}
            tipRefs={tips.mapRefs}
            fill={wide}
          />

          {/* Tapping the total explains it: what a waypoint is, and what counts as a day. */}
          <Pressable
            style={s.heroTotal}
            onPress={() => navigation.navigate('WaypointsInfo')}
            hitSlop={8}
            accessibilityRole='button'
            accessibilityLabel={t('journey.journey.waypointsEarnedOnDays', {
              count: days,
              waypoints: formatNumber(waypoints),
            })}
            accessibilityHint={t('journey.journey.explainsWaypointsAndHow')}
          >
            <AnimatedNumber
              value={waypoints}
              duration={900}
              style={s.heroNumber}
            />
            <Text style={s.heroLabel}>
              {t('journey.journey.waypointsEarnedOnDays2', { count: days })}
            </Text>
          </Pressable>
          <TrailLink />
        </View>
      </LinearGradient>

      <View style={[s.listArea, wide && s.column]}>
        {/* Behind the status bar, so its light icons still read over this column. */}
        {wide ? <View style={[s.statusStrip, { height: insets.top }]} /> : null}
        <Animated.ScrollView
          refreshControl={refreshControl}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true },
          )}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingHorizontal: space.lg,
            paddingBottom: space.lg,
          }}
        >
          {next ? (
            <FadeIn>
              <GroupLabel>{t('journey.journey.nextMilestone')}</GroupLabel>
              <Card>
                <View style={s.nextTop}>
                  <Text style={s.nextName}>{next.name}</Text>
                  <Text style={s.nextCount}>
                    {formatNumber(waypoints)} / {formatNumber(next.waypoints)}
                  </Text>
                </View>
                <View style={{ marginTop: 7 }}>
                  <ProgressBar value={progress} color={colors.aurora} />
                </View>
                <Text style={s.nextSub}>
                  {t('journey.journey.toGo', {
                    waypoints: formatNumber(
                      Math.max(next.waypoints - waypoints, 0),
                    ),
                  })}
                </Text>
              </Card>
            </FadeIn>
          ) : null}

          <FadeIn delay={90}>
            <TernaryCard />
          </FadeIn>

          <FadeIn delay={180}>
            {/* Where the bird is headed comes first, then the stops passed, newest first. */}
            <GroupLabel
              accessory={
                <InfoDot
                  label={t('journey.journey.whereTheRouteComes')}
                  onPress={() => navigation.navigate('RouteInfo')}
                />
              }
            >
              {t('journey.journey.stops')}
            </GroupLabel>
            <Group>
              {[
                ...(next
                  ? [
                      <Row
                        key={next.id}
                        title={next.name}
                        sub={t('journey.journey.next', {
                          waypoints: formatNumber(next.waypoints),
                        })}
                        icon={
                          <View style={[s.msDot, s.msPending]}>
                            <Text style={s.msPendingText}>—</Text>
                          </View>
                        }
                      />,
                    ]
                  : []),
                ...[...reached].reverse().map((m, i) => (
                  <Row
                    key={m.id}
                    title={m.name}
                    sub={[
                      m.lap > 1
                        ? t('journey.journey.migration', { lap: m.lap })
                        : null,
                      formatNumber(m.waypoints),
                      m.reachedOn ? formatShortDate(m.reachedOn) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    chevron
                    onPress={() =>
                      navigation.navigate('Destination', {
                        waypoints: m.waypoints,
                      })
                    }
                    icon={
                      <View
                        style={[
                          s.msDot,
                          {
                            backgroundColor:
                              colors[
                                JourneyStyles.MILESTONE_COLORS[
                                  (reached.length - 1 - i) %
                                    JourneyStyles.MILESTONE_COLORS.length
                                ]
                              ],
                          },
                        ]}
                      >
                        <Icon
                          name='check-bold'
                          size={14}
                          color={colors.onAction}
                        />
                      </View>
                    }
                  />
                )),
              ]}
            </Group>
          </FadeIn>

          <FadeIn delay={270}>
            <GroupLabel>
              {t('journey.journey.howWaypointsAreEarned')}
            </GroupLabel>
            <Group>
              {earnableRules({
                food: settings.trackFood,
                mood: settings.trackMood,
                water: settings.trackWater,
                movement: settings.trackMovement,
                weight: settings.trackWeight,
                medication: settings.medications.length > 0,
                goal: goalReachable,
                rest: settings.restDaysPerWeek > 0,
                ternary: Boolean(ternary) && !ternaryHidden,
              }).map((rule) => (
                <Row
                  key={rule.id}
                  title={rule.label}
                  icon={
                    <IconBadge
                      bg={colors[JourneyStyles.RULE_STYLE[rule.id].bg]}
                    >
                      <Text
                        style={[
                          s.rulePoints,
                          {
                            color: colors[JourneyStyles.RULE_STYLE[rule.id].fg],
                          },
                        ]}
                      >
                        {rule.points}
                        {rule.id === WaypointSource.Streak ? '+' : ''}
                      </Text>
                    </IconBadge>
                  }
                />
              ))}
            </Group>
          </FadeIn>
        </Animated.ScrollView>
        {/* Once the list scrolls under the hero, a soft shadow shows where it goes beneath. */}
        {wide ? null : (
          <Animated.View
            pointerEvents='none'
            style={[
              s.heroShadow,
              {
                opacity: scrollY.interpolate({
                  inputRange: [0, 12],
                  outputRange: [0, 1],
                  extrapolate: 'clamp',
                }),
              },
            ]}
          >
            <LinearGradient
              colors={[colors.heroShadow, colors.heroShadowClear]}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        )}
      </View>
      {tips.shown && tips.text ? (
        <TipOverlay
          rect={tips.shown.rect}
          lead={tips.text.lead}
          rest={tips.text.rest}
          position={tips.shown.position}
          total={tips.shown.total}
          onGotIt={tips.gotIt}
          onSkip={tips.skipAll}
        />
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.paper },
    rootWide: { flexDirection: 'row' },
    column: { flex: 1 },
    // Wide, the map and total sit in the middle of the space under the header.
    heroBody: { flex: 1, justifyContent: 'center' },
    statusStrip: { backgroundColor: gradients.journey[0] },
    listArea: { flex: 1 },
    heroTotal: { alignItems: 'center', marginTop: 6 },
    heroShadow: { position: 'absolute', top: 0, left: 0, right: 0, height: 14 },
    hero: { paddingHorizontal: space.lg, paddingBottom: space.lg },
    heroHeader: { paddingHorizontal: 0, paddingBottom: space.md },
    heroNumber: {
      fontFamily: font.displayMedium,
      fontSize: 34,
      color: colors.onJourneyHero,
      lineHeight: 38,
    },
    heroLabel: {
      ...typography.meta,
      color: colors.onDarkSoft,
      marginTop: 3,
    },
    nextTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    nextName: { fontFamily: font.semibold, fontSize: 14, color: colors.ink },
    nextCount: typography.caption,
    nextSub: { ...typography.caption, marginTop: 7 },
    msDot: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    msPending: {
      backgroundColor: colors.card,
      borderWidth: 2,
      borderColor: colors.dove,
      borderStyle: 'dashed',
    },
    msPendingText: { color: colors.ink3, fontSize: 11, fontFamily: font.bold },
    rulePoints: { fontFamily: font.bold, fontSize: typography.small.fontSize },
  }),
);
