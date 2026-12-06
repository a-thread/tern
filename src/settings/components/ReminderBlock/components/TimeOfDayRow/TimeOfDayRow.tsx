import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { SegmentedControl, Stepper } from '@shared/components/ui';
import { SettingsSubRow } from '@/settings/components/SettingsSubRow/SettingsSubRow';
import {
  clockParts,
  Meridiem,
  stepHour,
  stepMinute,
  withMeridiem,
  withTyped24Hour,
  withTypedHour,
  withTypedMinute,
} from './utils/timeOfDay';
import { t } from '@shared/i18n/i18n';
import { uses24HourClock } from '@shared/utils/date';

const MERIDIEMS: readonly Meridiem[] = [Meridiem.Am, Meridiem.Pm];

/** am/pm is its own control, so 8 am → 8 pm is one tap. */
export default function TimeOfDayRow({
  label,
  minutes,
  onChange,
  minuteStep,
  nested = true,
}: {
  label: string;
  /** Minutes after midnight. */
  minutes: number;
  onChange: (minutes: number) => void;
  /** How far − / + moves the minutes. */
  minuteStep: number;
  /** Indent under a reminder's toggle (default). */
  nested?: boolean;
}) {
  const s = useStyles();
  const { hour, minute, meridiem } = clockParts(minutes);
  // A language on a 24-hour clock shows 0–23 and no am/pm.
  const h24 = uses24HourClock();
  // What's being typed: saved once the field is left, so "12" isn't saved as 1 and then 12.
  // The ref holds it too, so leaving the field (blur and submit both fire) saves it once.
  const [hourText, setHourText] = useState<string | null>(null);
  const [minuteText, setMinuteText] = useState<string | null>(null);
  const draft = useRef<string | null>(null);

  const clear = () => {
    draft.current = null;
    setHourText(null);
    setMinuteText(null);
  };
  // A step or am / pm drops any half-typed value, so the field shows what was saved.
  const change = (next: number) => {
    clear();
    onChange(next);
  };
  const type = (set: (text: string) => void) => (text: string) => {
    draft.current = text;
    set(text);
  };
  const commit = (parse: (minutes: number, text: string) => number | null) => {
    const next = draft.current === null ? null : parse(minutes, draft.current);
    clear();
    if (next !== null && next !== minutes) onChange(next);
  };

  return (
    <SettingsSubRow label={label} nested={nested}>
      <View style={s.controls}>
        <Stepper
          compact
          value={
            hourText ??
            (h24
              ? String(Math.floor(minutes / 60)).padStart(2, '0')
              : String(hour))
          }
          onDecrement={() => change(stepHour(minutes, -1))}
          onIncrement={() => change(stepHour(minutes, 1))}
          decrementLabel={t('settings.timeOfDayRow.anHourEarlier', { label })}
          incrementLabel={t('settings.timeOfDayRow.anHourLater', { label })}
          valueLabel={t('settings.timeOfDayRow.hour', { label })}
          keyboardType='number-pad'
          valueMinWidth={20}
          onChangeValue={type(setHourText)}
          onEndEditing={() => commit(h24 ? withTyped24Hour : withTypedHour)}
        />
        <Text style={s.colon}>:</Text>
        <Stepper
          compact
          value={minuteText ?? String(minute).padStart(2, '0')}
          onDecrement={() => change(stepMinute(minutes, -1, minuteStep))}
          onIncrement={() => change(stepMinute(minutes, 1, minuteStep))}
          decrementLabel={t('settings.timeOfDayRow.minutesEarlier', {
            label,
            minuteStep,
          })}
          incrementLabel={t('settings.timeOfDayRow.minutesLater', {
            label,
            minuteStep,
          })}
          valueLabel={t('settings.timeOfDayRow.minutes', { label })}
          keyboardType='number-pad'
          valueMinWidth={22}
          onChangeValue={type(setMinuteText)}
          onEndEditing={() => commit(withTypedMinute)}
        />
        {h24 ? null : (
          <SegmentedControl
            options={MERIDIEMS}
            value={meridiem}
            onChange={(m) => change(withMeridiem(minutes, m))}
            label={(m) => t(`date.meridiem.${m}`)}
            style={s.meridiem}
          />
        )}
      </View>
    </SettingsSubRow>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    controls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    colon: { fontFamily: font.semibold, fontSize: 13, color: colors.ink2 },
    meridiem: { width: 84, marginLeft: 4 },
  }),
);
