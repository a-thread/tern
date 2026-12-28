import React, { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type HostInstance,
} from 'react-native';
import Svg, { G } from 'react-native-svg';

import { radius } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { AnimatedPath } from '@shared/components/FlightPath/FlightPath';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { t } from '@shared/i18n/i18n';
import { TRAIL_PALETTE } from '../../models/trailPalette';
import { useSettings } from '@/domain/settings/SettingsContext';
import { JourneyView } from '@/domain/settings/models/journeyView';
import { trailFor } from '@/domain/settings/models/trailColor';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { routeMilestones } from '@/domain/waypoints/models/milestone';
import { RouteId } from '@/domain/waypoints/models/routes';
import { JourneyMapShapes } from './models/journeyMapShapes';
import { MapLayout } from './models/mapLayout';
import { TernIcon } from './models/ternIcon';
import { routeIndex, routePath, routePointCount } from './utils/routeAt';
import { ternPose } from './utils/ternPose';
import { RouteShapes, routeView, routeViews } from './utils/routeShapes';
import { type FlockFriend, placeFlock } from './utils/flockPlacement';
import { legZoom } from './utils/legZoom';
import { stopLabel, type TappedStop } from './utils/stopLabel';
import { useBirdFlight } from './hooks/useBirdFlight';
import { useMapTap } from './hooks/useMapTap';
import { useMapZoom } from './hooks/useMapZoom';
import { FlockNames } from './components/FlockNames/FlockNames';
import { FlockTerns } from './components/FlockTerns/FlockTerns';
import { MapBase } from './components/MapBase/MapBase';
import { MapControls } from './components/MapControls/MapControls';
import { StopDots } from './components/StopDots/StopDots';
import { StopLabel } from './components/StopLabel/StopLabel';
import { TernBird } from './components/TernBird/TernBird';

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
  flock?: readonly FlockFriend[];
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

  const { travel, birdIndex } = useBirdFlight({ target, replayKey, still });
  const [width, setWidth] = useState(0);
  // Wide screens would make the map nearly screen-tall; narrowing it keeps its proportions.
  const maxWidth =
    (useWindowDimensions().height *
      MapLayout.MAX_SCREEN_SHARE *
      JourneyMapShapes.WIDTH) /
    shape.height;
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const fitWidth = Math.min(
    room.width,
    (room.height * JourneyMapShapes.WIDTH) / shape.height,
  );
  const [tapped, setTapped] = useState<TappedStop | null>(null);

  // Rounded: a total exactly on a stop can come back from `progress` a hair short of it.
  const next = stops.findIndex(
    (s) => s.waypoints > Math.round(progress * length),
  );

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
  const flockAt = placeFlock(flock, bird, birdW);

  const onPress = useMapTap({
    zoom,
    shape,
    scale,
    stops,
    tapPoint,
    moving,
    toggleWhole,
    setTapped,
  });
  const label = stopLabel({
    tapped,
    zoom,
    shape,
    scale,
    width,
    frameHeight,
    stops,
    next,
  });

  // For screen readers, which can't pinch: zoom in and out a step about the middle.
  const middle = { x: width / 2, y: frameHeight / 2 };
  const onAccessibilityAction = (name: string) => {
    if (name === 'zoomIn') zoomBy(1.5, middle);
    if (name === 'zoomOut') zoomBy(1 / 1.5, middle);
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
                <StopDots
                  shape={shape}
                  stops={stops}
                  next={next}
                  k={k}
                  trail={trail}
                />
                <FlockTerns friends={flockAt} rotate={zoom.rotate} k={k} />
                <TernBird
                  x={bird.x}
                  y={bird.y}
                  rotate={bird.rotate}
                  width={birdW}
                />
              </G>
            </Svg>
          </Pressable>
        </Animated.View>

        <FlockNames
          friends={flockAt}
          zoom={zoom}
          scale={scale}
          width={width}
          height={frameHeight}
        />

        {label && tapped ? (
          <StopLabel
            text={label.text}
            left={label.left}
            top={label.top}
            stop={tapped.stop}
          />
        ) : null}

        <MapControls
          whole={whole}
          onToggleWhole={toggleWhole}
          view={view}
          hasGlobe={!!views[JourneyView.Globe]}
          onView={(to) => {
            if (to !== view) updateSettings({ journeyView: to });
          }}
          zoomRef={tipRefs?.zoom}
          viewRef={tipRefs?.view}
        />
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

const useStyles = themedStyles(() =>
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
  }),
);
