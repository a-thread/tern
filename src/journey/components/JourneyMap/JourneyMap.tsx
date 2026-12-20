import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type HostInstance,
} from 'react-native';
import Svg, { Circle, G, Image as SvgImage } from 'react-native-svg';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { AnimatedPath } from '@shared/components/FlightPath';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { useSettings } from '@/domain/settings/SettingsContext';
import { JourneyView } from '@/domain/settings/models/journeyView';
import { trailFor } from '@/domain/settings/models/trailColor';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { TRAIL_PALETTE } from '@shared/models/trailPalette';
import { routeMilestones } from '@/domain/waypoints/models/milestone';
import { RouteId } from '@/domain/waypoints/models/routes';
import { JourneyMapShapes } from './models/journeyMapShapes';
import {
  nearestStop,
  pointAt,
  routeIndex,
  routePath,
  routePointCount,
  stopIndex,
} from './utils/routeAt';
import { ternPose } from './utils/ternPose';
import { RouteShapes, routeView, routeViews } from './utils/routeShapes';
import { FlockLooks } from '../../models/flockLooks';
import { toFrame, toMap } from './utils/mapZoom';
import { legZoom } from './utils/legZoom';
import { useMapZoom } from './hooks/useMapZoom';
import { MapBase } from './components/MapBase/MapBase';
import { t } from '@shared/i18n/i18n';

/** Timings and sizes for the map's tern, labels and toggle. */
class MapLayout {
  static readonly FLIGHT_MS = 1800;
  /** The tern's position updates at most this often (about 30 per second). */
  static readonly BIRD_UPDATE_MS = 33;
  /** Wings run corner to corner, so the wingspan is about twice this. */
  static readonly BIRD_W = 20;
  static readonly LABEL_W = 180;
  /** How far above or below the stop its name sits. */
  static readonly LABEL_ABOVE = 26;
  static readonly LABEL_BELOW = 10;
  /** The corner the zoom and view buttons take up, from the top-right: a name stays out of it. */
  static readonly CONTROLS_W = 128;
  static readonly CONTROLS_H = 48;
  /** How long a tapped stop's name stays up, from the latest tap. */
  static readonly LABEL_MS = 2500;
  /** Two taps this close together in time (ms) and space (points) make a double tap. */
  static readonly DOUBLE_TAP_MS = 300;
  static readonly DOUBLE_TAP_SLOP = 30;
}

/** The tern seen from above, cropped from design/flying-bird-icon.png. */
class TernIcon {
  static readonly SOURCE = require('../../../../assets/journey-tern.png');
  /** Height over width of the image. */
  static readonly RATIO = 119 / 72;
  /** Where its body sits in the image, as shares of the width and height: it turns about here. */
  static readonly ANCHOR = { x: 0.611, y: 0.464 };
  /** The way it's drawn heading, in degrees clockwise from east: right and a little down. */
  static readonly HEADING = 15;
}

/**
 * Where friends fly around the shared bird, in bird widths: a loose, leaderless cluster,
 * spaced so each friend's name fits under their bird.
 */
const FLOCK_SPOTS = [
  { x: -2.2, y: 1.8 },
  { x: 2.1, y: 2.1 },
  { x: -0.4, y: 3.6 },
  { x: 2.9, y: -1.1 },
  { x: -3.3, y: -0.8 },
  { x: 1.3, y: 4.9 },
  { x: -2.6, y: 5.0 },
  { x: 3.9, y: 3.6 },
];

/** Sizes for the flock's terns (their looks are in `FlockLooks`) and the names under them. */
class FlockIcons {
  /** Each silhouette's width on screen, in points; they're square. */
  static readonly SIZE = 16;
  /** How far below the bird's middle its name's pill starts, and the most room it gets. */
  static readonly NAME_BELOW = 10;
  static readonly NAME_W = 96;
  /** A friend who's resting is drawn fainter, the way rest days read in driftwood elsewhere. */
  static readonly RESTING_OPACITY = 0.55;
}

export function JourneyMap({
  progress,
  lap,
  replayKey = 0,
  tipRefs,
  flock,
  route = RouteId.Greenland,
  fill = false,
}: {
  /**
   * Which migration is drawn: Greenland's for your own journey, or whichever a ternary chose.
   * A route with no globe (the Dutch one) shows its flat map with no view toggle.
   */
  route?: RouteId;
  /**
   * A ternary's flock: the friends who showed up today, drawn in a loose cluster around the
   * bird (terns don't fly in a V, so there's no leader). Only who's here is passed, so a quiet
   * friend is never drawn at all. `look` is which bird and colour a friend flies as: their
   * place in the ternary, so it stays theirs from day to day.
   */
  flock?: readonly { name: string; resting: boolean; look: number }[];
  /** How far through the current migration, 0 to 1. */
  progress: number;
  /** Which migration this is: 1 for the first. */
  lap: number;
  replayKey?: number;
  /** The zoom button, the view toggle and the map itself, for Journey's tips to point at. */
  tipRefs?: {
    zoom: React.RefObject<HostInstance | null>;
    view: React.RefObject<HostInstance | null>;
    map: React.RefObject<HostInstance | null>;
  };
  /** Take the space it's given and fit inside it, instead of sizing from its width. */
  fill?: boolean;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { settings, updateSettings } = useSettings();
  const views = routeViews(route);
  const view = routeView(route, settings.journeyView);
  // Read from the module constant, so memos keyed on it stay valid.
  const shape = RouteShapes.VIEWS[route][view]!;
  // Memoised so the React Compiler knows nothing below changes it.
  const stops = useMemo(() => routeMilestones(route), [route]);
  const length = stops[stops.length - 1].waypoints;
  const { supporter } = useSubscription();
  const trail = TRAIL_PALETTE[trailFor(settings.trailColor, supporter)];
  const still = useReduceMotion();
  const target = routeIndex(progress, stops);
  const last = routePointCount(shape) - 1;
  const path = useMemo(() => routePath(shape), [shape]);

  const travel = useRef(new Animated.Value(still ? target : 0)).current;
  const [birdIndex, setBirdIndex] = useState(still ? target : 0);
  const [width, setWidth] = useState(0);
  // Wide screens would make the map nearly screen-tall; narrowing it keeps its proportions.
  const maxWidth =
    (useWindowDimensions().height * MAX_SCREEN_SHARE * JourneyMapShapes.WIDTH) /
    shape.height;
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const fitWidth = Math.min(
    room.width,
    (room.height * JourneyMapShapes.WIDTH) / shape.height,
  );
  // `tap` counts taps, so tapping the same stop again keeps its name up for longer.
  const [tapped, setTapped] = useState<{ stop: number; tap: number } | null>(
    null,
  );

  // Rounded: a total exactly on a stop can come back from `progress` a hair short of it.
  const next = stops.findIndex(
    (s) => s.waypoints > Math.round(progress * length),
  );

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

  useEffect(() => {
    if (tapped === null) return;
    const t = setTimeout(() => setTapped(null), MapLayout.LABEL_MS);
    return () => clearTimeout(t);
  }, [tapped]);

  // The drawing fills the width and keeps its proportions, so one scale maps between them.
  const scale = width ? width / JourneyMapShapes.WIDTH : 1;
  const frameHeight = width * (shape.height / JourneyMapShapes.WIDTH);
  // It opens close up on the leg the tern is flying, like the old route strip.
  const home = legZoom(shape, progress, width, frameHeight, stops);
  const {
    zoom,
    tapPoint,
    moving,
    zoomBy,
    whole,
    toggleWhole,
    frameProps,
    moveStyle,
  } = useMapZoom({
    width,
    height: frameHeight,
    home,
    resetKey: view,
    onGestureStart: () => setTapped(null),
  });
  // Dots, lines and the tern keep their size as the map zooms, so they're drawn this much smaller.
  const k = zoom.scale;
  const lastTap = useRef<{ at: number; x: number; y: number } | null>(null);
  const total = shape.lengths[last];
  // Built once per view: the tern's flight re-renders the map about 30 times a second.
  const dash = useMemo(
    () =>
      travel.interpolate({
        inputRange: shape.lengths.map((_, i) => i),
        outputRange: shape.lengths.map((l) => total - l),
        extrapolate: 'clamp',
      }),
    [travel, shape, total],
  );

  const bird = ternPose(shape, birdIndex, TernIcon.HEADING);
  const birdW = MapLayout.BIRD_W / k;
  const birdH = birdW * TernIcon.RATIO;
  // Where each friend flies, in the map's own units: spaced in bird widths, so the cluster
  // keeps its size on screen however far the map is zoomed.
  const flockAt = (flock ?? [])
    .slice(0, FLOCK_SPOTS.length)
    .map((friend, i) => ({
      ...friend,
      key: `${friend.look}-${friend.name}`,
      x: bird.x + FLOCK_SPOTS[i].x * birdW,
      y: bird.y + FLOCK_SPOTS[i].y * birdW,
    }));

  // What a held single tap reads when it goes off: the map as it is then, not as it was tapped.
  const current = useRef({ zoom, shape, scale });
  current.current = { zoom, shape, scale };
  const heldTap = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (heldTap.current) clearTimeout(heldTap.current);
    },
    [],
  );

  const onPress = (e: GestureResponderEvent) => {
    const at = tapPoint(e);
    const now = Date.now();
    const prev = lastTap.current;
    lastTap.current = { at: now, ...at };
    if (heldTap.current) clearTimeout(heldTap.current);
    heldTap.current = null;
    // A second tap close by, soon after, zooms out to the whole route, or back in to the leg.
    if (
      prev &&
      now - prev.at < MapLayout.DOUBLE_TAP_MS &&
      Math.hypot(at.x - prev.x, at.y - prev.y) < MapLayout.DOUBLE_TAP_SLOP
    ) {
      lastTap.current = null;
      setTapped(null);
      toggleWhole();
      return;
    }
    // Waits out a possible double tap, and ignores taps while the map is moving.
    heldTap.current = setTimeout(() => {
      heldTap.current = null;
      if (moving()) return;
      const map = current.current;
      const spot = toMap(map.zoom, at);
      const stop = nearestStop(
        map.shape,
        spot.x / map.scale,
        spot.y / map.scale,
        stops,
      );
      setTapped((was) => ({ stop, tap: (was?.tap ?? 0) + 1 }));
    }, MapLayout.DOUBLE_TAP_MS);
  };

  // Where the tapped stop shows in the frame, zoomed or not; no label for one zoomed out of view.
  const shown = tapped
    ? toFrame(zoom, {
        x: pointAt(shape, stopIndex(tapped.stop)).x * scale,
        y: pointAt(shape, stopIndex(tapped.stop)).y * scale,
      })
    : null;
  const labelLeft = shown
    ? Math.min(
        Math.max(shown.x - MapLayout.LABEL_W / 2, 0),
        Math.max(width - MapLayout.LABEL_W, 0),
      )
    : 0;
  // Above the stop, unless that's off the top or under the buttons in the corner.
  const above = shown ? shown.y - MapLayout.LABEL_ABOVE : 0;
  const underButtons =
    above < MapLayout.CONTROLS_H &&
    labelLeft + MapLayout.LABEL_W > width - MapLayout.CONTROLS_W;
  const label =
    tapped &&
    shown &&
    shown.x >= 0 &&
    shown.x <= width &&
    shown.y >= 0 &&
    shown.y <= frameHeight
      ? {
          text:
            tapped.stop === next
              ? t('journey.journeyMap.next', { name: stops[tapped.stop].name })
              : stops[tapped.stop].name,
          left: labelLeft,
          top:
            above < 4 || underButtons ? shown.y + MapLayout.LABEL_BELOW : above,
        }
      : null;

  // For screen readers, which can't pinch: zoom in and out a step about the middle.
  const middle = { x: width / 2, y: frameHeight / 2 };
  const onAccessibilityAction = (name: string) => {
    if (name === 'zoomIn') zoomBy(1.5, middle);
    if (name === 'zoomOut') zoomBy(1 / 1.5, middle);
  };

  const toggle = (to: JourneyView) => {
    if (to !== view) updateSettings({ journeyView: to });
  };

  const map = (
    // The visible frame, for the tip about stops (the layer inside it moves and scales).
    <View
      ref={tipRefs?.map}
      collapsable={false}
      style={fill ? { width: fitWidth } : [s.fit, { maxWidth }]}
    >
      <View
        {...frameProps}
        // Each view keeps its own proportions: the flat map is shorter than the globe.
        style={[
          s.frame,
          { aspectRatio: JourneyMapShapes.WIDTH / shape.height },
        ]}
        testID='journey-map'
        onLayout={(e) => {
          setWidth(e.nativeEvent.layout.width);
          frameProps.onLayout();
        }}
      >
        <Animated.View style={[StyleSheet.absoluteFill, moveStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onPress}
            accessibilityRole='button'
            accessibilityLabel={
              next >= 0
                ? t('journey.journeyMap.mapOfTheMigration', {
                    name: stops[next].name,
                  })
                : t('journey.journeyMap.mapOfTheMigration2')
            }
            accessibilityHint={t('journey.journeyMap.showsTheNameOf')}
            accessibilityActions={[
              { name: 'zoomIn', label: t('journey.journeyMap.zoomIn') },
              { name: 'zoomOut', label: t('journey.journeyMap.zoomOut') },
            ]}
            onAccessibilityAction={(e) =>
              onAccessibilityAction(e.nativeEvent.actionName)
            }
          >
            <Svg
              width='100%'
              height='100%'
              viewBox={`0 0 ${JourneyMapShapes.WIDTH} ${shape.height}`}
            >
              {/* The zoom and turn, drawn as part of the map so it stays sharp close up. */}
              <G
                transform={`translate(${zoom.x / scale}, ${zoom.y / scale}) rotate(${zoom.rotate}) scale(${zoom.scale})`}
              >
                <MapBase shape={shape} path={path} lap={lap} k={k} />
                <AnimatedPath
                  d={path}
                  fill='none'
                  stroke={trail}
                  strokeWidth={2.2 / k}
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeDasharray={total}
                  strokeDashoffset={dash as unknown as number}
                />

                {stops.map((stop, i) => {
                  const p = pointAt(shape, stopIndex(i));
                  const reached = i < next || next < 0;
                  if (i === next)
                    return (
                      <Circle
                        key={stop.id}
                        cx={p.x}
                        cy={p.y}
                        r={4 / k}
                        fill={colors.sun}
                      />
                    );
                  if (reached)
                    return (
                      <Circle
                        key={stop.id}
                        cx={p.x}
                        cy={p.y}
                        r={2.6 / k}
                        fill={trail}
                      />
                    );
                  return (
                    <Circle
                      key={stop.id}
                      cx={p.x}
                      cy={p.y}
                      r={2.6 / k}
                      fill='none'
                      stroke={colors.routeAhead}
                      strokeWidth={1.2 / k}
                    />
                  );
                })}

                {/* Each friend's own tern, in their colour. Turned and scaled back by the
                    map's own zoom, so it stays right side up and the same size on screen. */}
                {flockAt.map((friend) => (
                  <G
                    key={friend.key}
                    transform={`translate(${friend.x}, ${friend.y}) rotate(${-zoom.rotate}) scale(${1 / k})`}
                    opacity={friend.resting ? FlockIcons.RESTING_OPACITY : 1}
                  >
                    <SvgImage
                      href={FlockLooks.source(friend.look)}
                      x={-FlockIcons.SIZE / 2}
                      y={-FlockIcons.SIZE / 2}
                      width={FlockIcons.SIZE}
                      height={FlockIcons.SIZE}
                    />
                  </G>
                ))}

                {/* Seen from above, so it can turn about its body to face any way it flies. */}
                <G
                  transform={`translate(${bird.x}, ${bird.y}) rotate(${bird.rotate})`}
                >
                  <SvgImage
                    href={TernIcon.SOURCE}
                    x={-TernIcon.ANCHOR.x * birdW}
                    y={-TernIcon.ANCHOR.y * birdH}
                    width={birdW}
                    height={birdH}
                  />
                </G>
              </G>
            </Svg>
          </Pressable>
        </Animated.View>

        {/* Friends' names, in pills like a stop's, each in its friend's colour. */}
        {flockAt.map((friend) => {
          const at = toFrame(zoom, {
            x: friend.x * scale,
            y: friend.y * scale,
          });
          if (at.x < 0 || at.x > width || at.y < 0 || at.y > frameHeight)
            return null;
          return (
            <View
              key={friend.key}
              pointerEvents='none'
              style={[
                s.name,
                {
                  left: at.x - FlockIcons.NAME_W / 2,
                  top: at.y + FlockIcons.NAME_BELOW,
                  opacity: friend.resting ? FlockIcons.RESTING_OPACITY : 1,
                },
              ]}
            >
              <Text
                style={[s.labelText, { color: FlockLooks.color(friend.look) }]}
                numberOfLines={1}
              >
                {friend.name}
              </Text>
            </View>
          );
        })}

        {label && tapped ? (
          <View
            pointerEvents='none'
            style={[s.label, { left: label.left, top: label.top }]}
          >
            <FadeIn key={tapped.stop}>
              <Text style={s.labelText} numberOfLines={1}>
                {label.text}
              </Text>
            </FadeIn>
          </View>
        ) : null}

        <View style={s.controls}>
          {/* The same as a double tap: out to the whole route, or back in to the leg. */}
          <Pressable
            ref={tipRefs?.zoom}
            collapsable={false}
            onPress={toggleWhole}
            hitSlop={6}
            style={[s.pill, s.pillButton]}
            accessibilityRole='button'
            accessibilityLabel={
              whole
                ? t('journey.journeyMap.zoomToTheTern')
                : t('journey.journeyMap.showTheWholeRoute')
            }
          >
            <Icon
              name={whole ? 'crosshairs-gps' : 'arrow-expand'}
              size={14}
              color={colors.onDark}
            />
          </Pressable>
          {/* Only for a route with both views: the Dutch route has no globe. */}
          {views[JourneyView.Globe] ? (
            <View
              ref={tipRefs?.view}
              collapsable={false}
              style={[s.pill, s.toggle]}
            >
              {[
                {
                  to: JourneyView.Map,
                  icon: 'map-outline' as const,
                  name: t('journey.journeyMap.flatMap'),
                },
                {
                  to: JourneyView.Globe,
                  icon: 'earth' as const,
                  name: t('journey.journeyMap.globe'),
                },
              ].map(({ to, icon, name }) => (
                <Pressable
                  key={to}
                  onPress={() => toggle(to)}
                  hitSlop={6}
                  style={[s.toggleButton, view === to && s.toggleOn]}
                  accessibilityRole='button'
                  accessibilityLabel={name}
                  accessibilityState={{ selected: view === to }}
                >
                  <Icon
                    name={icon}
                    size={15}
                    color={view === to ? colors.onDark : colors.routeAhead}
                  />
                </Pressable>
              ))}
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
  if (!fill) return map;
  return (
    <View
      style={s.fill}
      testID='journey-map-room'
      onLayout={(e) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        setRoom({ width: w, height: h });
      }}
    >
      {map}
    </View>
  );
}

/** The most of the screen's height the map may take. */
const MAX_SCREEN_SHARE = 0.45;

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    fit: { width: '100%', alignSelf: 'center' },
    // Shrinks to what's left beside the rest of its column, so the map never pushes past it.
    fill: {
      flex: 1,
      minHeight: 0,
      alignSelf: 'stretch',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // Zoomed in, the map stays inside its frame, rounded like the app's other cards.
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: radius.xl,
    },
    label: {
      position: 'absolute',
      width: MapLayout.LABEL_W,
      alignItems: 'center',
    },
    name: {
      position: 'absolute',
      width: FlockIcons.NAME_W,
      alignItems: 'center',
    },
    labelText: {
      ...typography.label,
      color: colors.onDark,
      backgroundColor: colors.chipOnDark,
      borderRadius: 10,
      overflow: 'hidden',
      paddingHorizontal: 9,
      paddingVertical: 3,
    },
    controls: {
      position: 'absolute',
      top: space.lg,
      right: space.lg,
      flexDirection: 'row',
      gap: 6,
    },
    pill: {
      backgroundColor: colors.chipOnDark,
      borderRadius: radius.pill,
    },
    pillButton: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggle: { flexDirection: 'row', padding: 2 },
    toggleButton: {
      width: 28,
      height: 24,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    toggleOn: { backgroundColor: colors.mapLand },
  }),
);
