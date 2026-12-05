import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PopupCard, popup } from '@shared/components/PopupCard/PopupCard';
import { gradients } from '@shared/theme';
import { useActivity } from '../../domain/activity/ActivityContext';
import { useMovement } from '../../domain/movement/MovementContext';
import { StreakFreezes } from '../../domain/activity/models/dayRecord';
import { streakRules } from './models/streakRules';
import { t } from '@shared/i18n/i18n';

export default function StreakScreen() {
  const { streak, freezes } = useActivity();
  const movement = useMovement();
  const rules = streakRules({ movement: movement.enabled });

  return (
    <PopupCard colors={gradients.waypoints} journeyLink={false}>
      <Text style={popup.label}>{t('today.streak.yourStreak')}</Text>
      <Text style={popup.big}>
        {streak > 0
          ? t('today.streak.days', { count: streak })
          : t('today.streak.notStartedYet')}
      </Text>
      <Text style={popup.label}>
        {t('today.streak.ofFreezes', { freezes, max: StreakFreezes.MAX })}
      </Text>

      <View style={popup.section}>
        <Text style={popup.sectionTitle}>{t('today.streak.streak')}</Text>
        {rules.streak.map((line) => (
          <Text key={line} style={[popup.lineText, s.line]}>
            {line}
          </Text>
        ))}
      </View>

      <View style={popup.section}>
        <Text style={popup.sectionTitle}>{t('today.streak.freezes')}</Text>
        {rules.freezes.map((line) => (
          <Text key={line} style={[popup.lineText, s.line]}>
            {line}
          </Text>
        ))}
      </View>
    </PopupCard>
  );
}

const s = StyleSheet.create({
  line: { lineHeight: 18, paddingVertical: 3 },
});
