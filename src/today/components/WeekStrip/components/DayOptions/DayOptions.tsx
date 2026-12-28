import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { t } from '@shared/i18n/i18n';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useSettings } from '@/domain/settings/SettingsContext';
import { easeLayout } from '@/today/utils/easeLayout';
import { useUnwellDay } from '@/today/hooks/useUnwellDay';
import { useShortNight } from './hooks/useShortNight';
import { dayOptions, DayOptionsEntry } from './utils/dayOptions';
import { DayOptionsSheet } from './components/DayOptionsSheet/DayOptionsSheet';

/**
 * The one quiet line under the week strip for the days that aren't usual. Asking, never
 * assuming: only a tap on it marks anything.
 */
export function DayOptions({
  restRef,
}: {
  /** The rest day tip points at the line while rest is on offer. */
  restRef?: React.RefObject<HostInstance | null>;
}) {
  const s = useStyles();
  const { isToday } = useViewedDay();
  const { settings } = useSettings();
  const { week, restLeft, todayIsRest, takeRestDay, stepsReadable } =
    useActivity();
  const unwell = useUnwellDay();
  const shortNight = useShortNight();
  const [open, setOpen] = useState(false);

  const options = dayOptions({
    isToday,
    canMarkUnwell: unwell.canEdit,
    isUnwell: unwell.isUnwell,
    todayIsRest,
    reached: week.find((d) => d.isToday)?.reachedGoal ?? false,
    restLeft,
    restDaysPerWeek: settings.restDaysPerWeek,
    stepsReadable,
    shortNight,
  });
  if (options.entry === DayOptionsEntry.None) return null;

  const takeRest = () => {
    easeLayout(); // the page glides to its new shape
    takeRestDay();
  };
  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };
  const entry = {
    [DayOptionsEntry.Sheet]: t('today.dayOptions.restOrUnwellToday'),
    [DayOptionsEntry.Unwell]: t('today.unwellLink.unwellToday'),
    [DayOptionsEntry.Instead]: t('today.dayOptions.unwellInstead'),
    [DayOptionsEntry.PastDay]: t('today.unwellLink.markThisDay'),
  }[options.entry];
  const anchored =
    options.entry === DayOptionsEntry.Sheet && !options.shortNightLink;

  const line = (
    <Pressable
      onPress={() =>
        options.entry === DayOptionsEntry.Sheet ? setOpen(true) : unwell.mark()
      }
      hitSlop={8}
      accessibilityRole='button'
    >
      <Text style={s.text}>{entry}</Text>
    </Pressable>
  );

  return (
    <>
      {options.shortNightLink ? (
        // Wrapped in a view Android won't flatten away, so the tip on Today can measure it.
        <View ref={restRef} collapsable={false} style={s.anchor}>
          <Pressable onPress={takeRest} hitSlop={8} accessibilityRole='button'>
            <Text style={s.restText}>
              {t('today.weekStrip.shortNight', { count: restLeft })}
            </Text>
          </Pressable>
        </View>
      ) : null}
      {anchored ? (
        <View ref={restRef} collapsable={false} style={s.anchor}>
          {line}
        </View>
      ) : (
        <View style={s.anchor}>{line}</View>
      )}
      {options.entry === DayOptionsEntry.Sheet ? (
        <DayOptionsSheet
          visible={open}
          onClose={() => setOpen(false)}
          rest={options.rest}
          restLeft={restLeft}
          onRest={() => choose(takeRest)}
          onUnwell={() => choose(unwell.mark)}
        />
      ) : null}
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    anchor: { alignSelf: 'center', marginTop: space.sm },
    text: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.ink3,
      textAlign: 'center',
    },
    restText: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.driftwood,
      textAlign: 'center',
    },
  }),
);
