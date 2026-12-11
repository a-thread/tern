import React, { useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
} from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { clockTime } from '@shared/utils/date';
import { t } from '@shared/i18n/i18n';
import { clampEnd, clockAt, SleepTimeline } from '../../models/sleepTimeline';

const HANDLE = 28;

/** Bedtime and wake time on one line around the night: drag either end. Each end is adjustable for screen readers. */
export function SleepWindow({
  start,
  bed,
  wake,
  onChange,
}: {
  /** Where the line starts. */
  start: Date;
  /** Minutes along the timeline. */
  bed: number;
  wake: number;
  onChange: (bed: number, wake: number) => void;
}) {
  const s = useStyles();
  const [width, setWidth] = useState(0);
  // The latest values, for gestures that started a few renders ago.
  const latest = useRef({ bed, wake, width, onChange });
  latest.current = { bed, wake, width, onChange };
  const x = (offset: number) => (offset / SleepTimeline.LENGTH) * width;

  const responder = (isBed: boolean) => {
    let from = 0;
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        from = isBed ? latest.current.bed : latest.current.wake;
      },
      onPanResponderMove: (_, g) => {
        const { bed: b, wake: w, width: wd, onChange: set } = latest.current;
        if (!wd) return;
        const moved = from + (g.dx / wd) * SleepTimeline.LENGTH;
        if (isBed) set(clampEnd(moved, w, true), w);
        else set(b, clampEnd(moved, b, false));
      },
    });
  };
  // Made once: a gesture reads `latest`, so it never needs remaking mid-drag.
  const bedPan = useMemo(() => responder(true), []);
  const wakePan = useMemo(() => responder(false), []);

  const nudge = (isBed: boolean) => (e: AccessibilityActionEvent) => {
    const step =
      e.nativeEvent.actionName === 'increment'
        ? SleepTimeline.NUDGE
        : -SleepTimeline.NUDGE;
    if (isBed) onChange(clampEnd(bed + step, wake, true), wake);
    else onChange(bed, clampEnd(wake + step, bed, false));
  };
  const actions = [
    { name: 'increment', label: t('sleep.sleepScreen.later') },
    { name: 'decrement', label: t('sleep.sleepScreen.earlier') },
  ];
  const bedText = clockTime(clockAt(start, bed));
  const wakeText = clockTime(clockAt(start, wake));

  return (
    <View>
      <View style={s.labels}>
        <View>
          <Text style={s.label}>{t('sleep.sleepScreen.bedtime')}</Text>
          <Text style={s.time}>{bedText}</Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={s.label}>{t('sleep.sleepScreen.wakeTime')}</Text>
          <Text style={s.time}>{wakeText}</Text>
        </View>
      </View>
      <View
        style={s.track}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        accessibilityLabel={t('sleep.sleepScreen.window', {
          from: bedText,
          to: wakeText,
        })}
      >
        <View
          style={[
            s.fill,
            { left: x(bed), width: Math.max(0, x(wake) - x(bed)) },
          ]}
        />
        <View
          {...bedPan.panHandlers}
          style={[s.handle, { left: x(bed) - HANDLE / 2 }]}
          hitSlop={12}
          accessible
          accessibilityRole='adjustable'
          accessibilityLabel={t('sleep.sleepScreen.bedtime')}
          accessibilityValue={{ text: bedText }}
          accessibilityActions={actions}
          onAccessibilityAction={nudge(true)}
        />
        <View
          {...wakePan.panHandlers}
          style={[s.handle, { left: x(wake) - HANDLE / 2 }]}
          hitSlop={12}
          accessible
          accessibilityRole='adjustable'
          accessibilityLabel={t('sleep.sleepScreen.wakeTime')}
          accessibilityValue={{ text: wakeText }}
          accessibilityActions={actions}
          onAccessibilityAction={nudge(false)}
        />
      </View>
      <Text style={s.hint}>{t('sleep.sleepScreen.dragHint')}</Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    labels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: space.sm,
    },
    label: typography.caption,
    time: { ...typography.rowTitle, color: colors.night },
    track: {
      height: HANDLE,
      justifyContent: 'center',
      marginHorizontal: HANDLE / 2,
    },
    fill: {
      position: 'absolute',
      height: 8,
      borderRadius: radius.sm,
      backgroundColor: colors.night,
    },
    handle: {
      position: 'absolute',
      width: HANDLE,
      height: HANDLE,
      borderRadius: HANDLE / 2,
      backgroundColor: colors.card,
      borderWidth: 3,
      borderColor: colors.night,
    },
    hint: { ...typography.caption, marginTop: space.sm },
  }),
);
