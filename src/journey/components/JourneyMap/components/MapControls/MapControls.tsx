import React from 'react';
import { Pressable, StyleSheet, View, type HostInstance } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';
import { JourneyView } from '@/domain/settings/models/journeyView';

/** The zoom button and, for a route with a globe, the flat map / globe toggle. */
export function MapControls({
  whole,
  onToggleWhole,
  view,
  hasGlobe,
  onView,
  zoomRef,
  viewRef,
}: {
  whole: boolean;
  onToggleWhole: () => void;
  view: JourneyView;
  /** Only for a route with both views: the Dutch route has no globe. */
  hasGlobe: boolean;
  onView: (to: JourneyView) => void;
  zoomRef?: React.RefObject<HostInstance | null>;
  viewRef?: React.RefObject<HostInstance | null>;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.controls}>
      {/* The same as a double tap: out to the whole route, or back in to the leg. */}
      <Pressable
        ref={zoomRef}
        collapsable={false}
        onPress={onToggleWhole}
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
      {hasGlobe ? (
        <View ref={viewRef} collapsable={false} style={[s.pill, s.toggle]}>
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
              onPress={() => onView(to)}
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
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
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
