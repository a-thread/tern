import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Frequency } from '@shared/models/frequency';
import {
  Group,
  GroupLabel,
  FootNote,
  PushHeader,
  ToggleRow,
} from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { newId } from '@shared/utils/id';
import { useMedication } from '../../domain/medication/MedicationContext';
import {
  cleanMedName,
  newMedication,
  validateMedName,
  type Medication,
  MedicationLimits,
} from '../../domain/settings/models/medication';
import { useSettings } from '../../domain/settings/SettingsContext';
import TimeStepperRow from '../components/TimeStepperRow/TimeStepperRow';
import { ReminderTimeRow } from '../components/ReminderBlock/ReminderBlock';
import { stepWeekday } from '../../domain/settings/models/reminderTimes';
import { weekdayPlural } from '../../domain/settings/models/reminderDescriptions';
import { confirm } from '@shared/utils/confirm';
import { t } from '@shared/i18n/i18n';
import { clockTime } from '@shared/utils/date';

export default function MedicationScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const { removeMedication } = useMedication();
  const toast = useToast();
  const meds = settings.medications;
  const [newName, setNewName] = useState('');

  const change = (id: string, patch: Partial<Medication>) =>
    updateSettings({
      medications: meds.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    });

  const add = () => {
    const problem = validateMedName(newName);
    if (problem) {
      toast.show(problem);
      return;
    }
    updateSettings({ medications: [...meds, newMedication(newName, newId())] });
    setNewName('');
  };

  const confirmRemove = (m: Medication) =>
    confirm({
      title: t('settings.medication.stopTracking', { name: m.name }),
      message: t('settings.medication.itsHistoryIsRemoved'),
      action: t('shared.action.remove'),
      onConfirm: () => removeMedication(m.id),
    });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <PushHeader
        title={t('settings.medication.medication')}
        backLabel={t('settings.medication.settings')}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        keyboardShouldPersistTaps='handled'
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: 40,
        }}
      >
        <FootNote>{t('settings.medication.optionalTernOnlyKeeps')}</FootNote>

        {meds.map((m) => (
          <MedicationCard
            key={m.id}
            med={m}
            onChange={(patch) => change(m.id, patch)}
            onRemove={() => confirmRemove(m)}
            onInvalid={toast.show}
          />
        ))}

        {meds.length < MedicationLimits.MAX_COUNT ? (
          <>
            <GroupLabel>
              {meds.length
                ? t('settings.medication.addAnother')
                : t('settings.medication.addAMedication')}
            </GroupLabel>
            <View style={s.addRow}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                onSubmitEditing={add}
                placeholder={t('settings.medication.nameEGVitamin')}
                placeholderTextColor={colors.ink3}
                maxLength={MedicationLimits.MAX_NAME_LENGTH}
                autoCapitalize='sentences'
                returnKeyType='done'
                accessibilityLabel={t('settings.medication.medicationName')}
                style={s.input}
              />
              <Pressable
                onPress={add}
                disabled={!cleanMedName(newName)}
                style={[s.addBtn, !cleanMedName(newName) && { opacity: 0.4 }]}
                accessibilityRole='button'
              >
                <Text style={s.addText}>{t('shared.action.add')}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <FootNote>
            {t('settings.medication.youreTrackingTheMost', {
              maxCount: MedicationLimits.MAX_COUNT,
            })}
          </FootNote>
        )}
      </ScrollView>
    </View>
  );
}

function MedicationCard({
  med,
  onChange,
  onRemove,
  onInvalid,
}: {
  med: Medication;
  onChange: (patch: Partial<Medication>) => void;
  onRemove: () => void;
  onInvalid: (message: string) => void;
}) {
  const s = useStyles();
  // Edited locally and saved on blur, so each keystroke isn't a settings write.
  const [name, setName] = useState(med.name);
  useEffect(() => setName(med.name), [med.name]);

  const saveName = () => {
    const problem = validateMedName(name);
    if (problem) {
      onInvalid(problem);
      setName(med.name);
      return;
    }
    const clean = cleanMedName(name);
    setName(clean);
    if (clean !== med.name) onChange({ name: clean });
  };

  function reminderSub() {
    if (!med.remind) return t('settings.medication.noReminder');
    if (med.frequency === Frequency.Weekly)
      return t('settings.medication.at', {
        weekdayPlural: weekdayPlural(med.weekday),
        minutes: clockTime(med.at),
      });
    return t('settings.medication.everyDayAt', {
      minutes: clockTime(med.at),
    });
  }

  return (
    <>
      <GroupLabel>{med.name}</GroupLabel>
      <Group>
        <View style={s.nameRow}>
          <TextInput
            value={name}
            onChangeText={setName}
            onBlur={saveName}
            onSubmitEditing={saveName}
            maxLength={MedicationLimits.MAX_NAME_LENGTH}
            returnKeyType='done'
            accessibilityLabel={t('settings.medication.nameOf', {
              name: med.name,
            })}
            style={s.nameInput}
          />
        </View>
        <View style={s.freqRow}>
          <Text style={s.freqLabel}>{t('settings.medication.takeIt')}</Text>
          <View style={s.freqSeg}>
            {[Frequency.Daily, Frequency.Weekly].map((f) => (
              <Pressable
                key={f}
                onPress={() => onChange({ frequency: f })}
                style={[s.freqItem, med.frequency === f && s.freqItemOn]}
                accessibilityRole='button'
                accessibilityState={{ selected: med.frequency === f }}
              >
                <Text style={[s.freqText, med.frequency === f && s.freqTextOn]}>
                  {f === Frequency.Daily
                    ? t('settings.medication.daily')
                    : t('settings.medication.weekly')}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        {med.frequency === Frequency.Weekly ? (
          <TimeStepperRow
            nested={false}
            label={t('settings.medication.day')}
            value={weekdayPlural(med.weekday)}
            onStep={(d) => onChange({ weekday: stepWeekday(med.weekday, d) })}
          />
        ) : null}
        <ReminderTimeRow
          nested={false}
          label={t('settings.medication.due')}
          minutes={med.at}
          onChange={(at) => onChange({ at })}
        />
        <ToggleRow
          title={t('settings.medication.remindMe')}
          sub={reminderSub()}
          on={med.remind}
          onToggle={(v) => onChange({ remind: v })}
        />
        <Pressable
          style={s.removeRow}
          onPress={onRemove}
          accessibilityRole='button'
        >
          <Text style={s.removeText}>
            {t('settings.medication.stopTracking2')}
          </Text>
        </Pressable>
      </Group>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    nameRow: { paddingHorizontal: 13, paddingVertical: space.xs },
    nameInput: {
      fontFamily: font.medium,
      fontSize: 15,
      color: colors.ink,
      paddingVertical: space.sm,
    },
    freqRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 13,
      paddingVertical: 10,
    },
    freqLabel: typography.rowTitle,
    freqSeg: {
      flexDirection: 'row',
      backgroundColor: colors.track,
      borderRadius: 9,
      padding: 2,
    },
    freqItem: {
      paddingHorizontal: space.md,
      paddingVertical: 5,
      borderRadius: 7,
    },
    freqItemOn: { backgroundColor: colors.segment },
    freqText: typography.meta,
    freqTextOn: { fontFamily: font.semibold, color: colors.ink },
    removeRow: { paddingHorizontal: 13, paddingVertical: space.md },
    removeText: {
      fontFamily: font.semibold,
      fontSize: 13.5,
      color: colors.danger,
    },
    addRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    input: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: radius.md,
      paddingHorizontal: 13,
      paddingVertical: 11,
      fontFamily: font.body,
      fontSize: 14,
      color: colors.ink,
    },
    addBtn: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.md,
      paddingHorizontal: 18,
      paddingVertical: space.md,
    },
    addText: { fontFamily: font.bold, fontSize: 14, color: colors.onAction },
  }),
);
