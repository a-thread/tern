import React, { useMemo } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type HostInstance,
} from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { DayRing } from './components/DayRing/DayRing';
import { useUnwellDay } from '../../hooks/useUnwellDay';
import { UnwellLink } from './components/UnwellLink/UnwellLink';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { easeLayout } from '../../utils/easeLayout';
import { formatDayRange, weekdayLetter } from '@shared/utils/date';
import { weekOf } from '@/domain/activity/models/dayRecord';
import { weekRange } from './utils/weekRange';
import { useShortNight } from './hooks/useShortNight';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useActivity } from '@/domain/activity/ActivityContext';
import { useUnwellDays } from '@/domain/unwell-days/UnwellDaysContext';
import { factForDay } from './utils/ternFacts';
import { dayRingLabel } from './utils/dayRingLabel';
import { DayState } from '@shared/models/dayState';
import { showsRestLink } from '../../models/restLink';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';

/** Tapping a past day views it on Today and Food (`useViewedDay`). */
export function WeekStrip({
  replayKey,
  stripRef,
  restRef,
}: {
  replayKey: number;
  /** The rings and the rest-day link, for the tips on Today to point at. */
  stripRef?: React.RefObject<HostInstance | null>;
  restRef?: React.RefObject<HostInstance | null>;
}) {
  const s = useStyles();
  const {
    day: selectedDay,
    today: todayKey,
    isToday,
    editable,
    setDay: onSelect,
    showToday,
  } = useViewedDay();
  const { settings } = useSettings();
  const { todayIsUnwell } = useUnwellDays();
  const unwell = useUnwellDay();
  const shortNight = useShortNight();
  const {
    days,
    week: thisWeek,
    stepsReadable,
    restLeft,
    todayIsRest,
    takeRestDay,
    undoRestDay,
  } = useActivity();
  const reached = thisWeek.find((d) => d.isToday)?.reachedGoal ?? false;
  // The week the viewed day is in; the arrows page a week at a time, back as far as the history.
  const week = useMemo(
    () => weekOf(days, todayKey, selectedDay),
    [days, todayKey, selectedDay],
  );
  const { prev, next } = weekRange(selectedDay, todayKey, days[0]?.day);
  const pastWeek = next !== null;
  const restLink = showsRestLink({
    todayReached: reached,
    todayIsRest,
    restLeft,
    todayIsUnwell,
  });
  // Yesterday's rest day, if undoing it would change anything: a day short of the goal would
  // just be covered again by auto-detect. Looked up in all days, as yesterday may be last week.
  const viewed = days.find((d) => d.day === selectedDay);
  const undoable =
    editable &&
    !isToday &&
    viewed?.chosenRest === true &&
    (viewed.reachedGoal || !settings.autoDetectRestDays);
  const undoYesterday = () =>
    confirm({
      title: t('today.weekStrip.undoYesterdaysRestDay'),
      message: viewed?.reachedGoal
        ? t('today.weekStrip.youReachedYourGoal')
        : t('today.weekStrip.yesterdayBecomesAMissed'),
      action: t('shared.action.undo'),
      destructive: !viewed?.reachedGoal,
      onConfirm: () => {
        easeLayout(); // the page glides to its new shape
        undoRestDay(selectedDay);
      },
    });
  const movementGoal = settings.trackMovement
    ? settings.movementGoalMinutes
    : 0;

  return (
    <>
      <View ref={stripRef} collapsable={false} style={s.weekRow}>
        <WeekArrow
          name='chevron-left'
          label={t('today.weekStrip.previousWeek')}
          onPress={prev ? () => onSelect(prev) : undefined}
        />
        {week.map((d, i) => (
          <Pressable
            key={d.day}
            onPress={() => onSelect(d.day)}
            disabled={d.future}
            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
            accessibilityRole='button'
            accessibilityState={{
              selected: d.day === selectedDay,
              disabled: d.future,
            }}
            accessibilityLabel={dayRingLabel(d, movementGoal)}
          >
            <DayRing
              // Whichever got closer to a goal day: steps, or minutes of movement.
              progress={Math.min(
                Math.max(
                  d.goal > 0 ? d.steps / d.goal : 0,
                  movementGoal > 0 ? d.minutes / movementGoal : 0,
                ),
                1,
              )}
              moved={d.movedToGoal}
              replayKey={replayKey}
              delay={i * 80}
              label={weekdayLetter(d.day)}
              rest={d.state === DayState.Rest}
              unwell={d.state === DayState.Unwell}
              frozen={d.state === DayState.Frozen}
              today={d.isToday}
              selected={d.day === selectedDay}
            />
          </Pressable>
        ))}
        <WeekArrow
          name='chevron-right'
          label={t('today.weekStrip.nextWeek')}
          onPress={next ? () => onSelect(next) : undefined}
        />
      </View>
      <Text style={s.caption}>
        {pastWeek
          ? formatDayRange(week[0].day, week[6].day)
          : factForDay(todayKey)}
      </Text>
      {/* A rest day taken can always be undone; once the goal is reached a new one can't be taken. */}
      {!isToday ? (
        <View style={s.pastLinks}>
          {/* Yesterday's rest day can still be undone; older days are settled. */}
          {undoable ? (
            <Pressable
              onPress={undoYesterday}
              hitSlop={8}
              accessibilityRole='button'
            >
              <Text style={s.restLink}>
                {t('today.weekStrip.undoYesterdaysRestDay2')}
              </Text>
            </Pressable>
          ) : null}
          {unwell.isUnwell && unwell.canEdit ? (
            <Pressable
              onPress={unwell.clear}
              hitSlop={8}
              accessibilityRole='button'
            >
              <Text style={s.restLink}>
                {t('today.weekStrip.undoThisUnwellDay')}
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={showToday} hitSlop={8} accessibilityRole='button'>
            <Text style={[s.restLink, s.backLink]}>
              {t('today.weekStrip.backToToday')}
            </Text>
          </Pressable>
        </View>
      ) : todayIsUnwell && unwell.canEdit ? (
        <View style={s.restAnchor}>
          <Pressable
            onPress={unwell.clear}
            hitSlop={8}
            accessibilityRole='button'
          >
            <Text style={[s.restLink, s.anchored]}>
              {t('today.weekStrip.undoTodaysUnwellDay')}
            </Text>
          </Pressable>
        </View>
      ) : restLink && todayIsRest ? (
        // Wrapped in a view Android won't flatten away, so the tip on Today can measure it;
        // it hugs the text, so the tip's outline does too.
        <View ref={restRef} collapsable={false} style={s.restAnchor}>
          <Pressable
            onPress={() => {
              easeLayout(); // the page glides to its new shape
              undoRestDay();
            }}
            hitSlop={8}
            accessibilityRole='button'
          >
            <Text style={[s.restLink, s.anchored]}>
              {t('today.weekStrip.undoTodaysRestDay')}
            </Text>
          </Pressable>
        </View>
      ) : restLink ? (
        <View ref={restRef} collapsable={false} style={s.restAnchor}>
          <Pressable
            onPress={() => {
              easeLayout(); // the page glides to its new shape
              takeRestDay();
            }}
            hitSlop={8}
            accessibilityRole='button'
          >
            <Text style={[s.restLink, s.anchored]}>
              {shortNight
                ? t('today.weekStrip.shortNight', { count: restLeft })
                : t('today.weekStrip.takeTodayAsA', { count: restLeft })}
            </Text>
          </Pressable>
        </View>
      ) : !reached && stepsReadable && settings.restDaysPerWeek > 0 ? (
        // Only once a week's allowance is spent: with none allowed there's nothing "used".
        <Text style={[s.restLink, s.restNote]}>
          {t('today.weekStrip.thisWeeksRestDays')}
        </Text>
      ) : null}
      <UnwellLink />
    </>
  );
}

/** A week back or forward. Left without `onPress` at the end of the range: dimmed, so the rings don't shift. */
function WeekArrow({
  name,
  label,
  onPress,
}: {
  name: 'chevron-left' | 'chevron-right';
  label: string;
  onPress?: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
      accessibilityRole='button'
      accessibilityLabel={label}
      accessibilityState={{ disabled: !onPress }}
      style={s.arrow}
    >
      <Icon name={name} size={18} color={onPress ? colors.ink2 : colors.dove} />
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    arrow: { alignSelf: 'center' },
    weekRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: space.md,
      paddingHorizontal: 2,
    },
    caption: {
      fontFamily: font.body,
      fontSize: 11.5,
      lineHeight: 16,
      color: colors.ink3,
      textAlign: 'center',
      marginTop: space.sm,
      paddingHorizontal: space.md,
    },
    restLink: {
      fontFamily: font.semibold,
      fontSize: 12,
      color: colors.driftwood,
      textAlign: 'center',
      marginTop: space.sm,
    },
    restNote: { fontFamily: font.body, color: colors.ink3 },
    // The anchor carries the link's top margin, so the outline sits snug on the text.
    restAnchor: { alignSelf: 'center', marginTop: space.sm },
    anchored: { marginTop: 0 },
    backLink: { color: colors.coral },
    pastLinks: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: space.lg,
    },
  }),
);
