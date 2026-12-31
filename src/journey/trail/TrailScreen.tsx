import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { PopupCard, popup } from '@shared/components/PopupCard/PopupCard';
import { gradients, space } from '@shared/theme';
import { useSubscription } from '../../domain/subscription/SubscriptionContext';
import { TrailPicker } from './components/TrailPicker/TrailPicker';
import { t } from '@shared/i18n/i18n';

/** Non-Supporters (it lapsed while open) are told what it is rather than offered a dead choice. */
export default function TrailScreen() {
  const { supporter } = useSubscription();

  return (
    <PopupCard colors={gradients.journey} journeyLink={false}>
      <Text style={popup.title} accessibilityRole='header'>
        {t('journey.trail.yourTernsTrail')}
      </Text>
      <Text style={popup.label}>{t('journey.trail.aThankYouFor')}</Text>
      {supporter ? <TrailPicker /> : null}
      <Text style={[popup.soft, s.note]}>
        {supporter
          ? t('journey.trail.backToArcticIf')
          : t('journey.trail.supportersChooseTheColor')}
      </Text>
    </PopupCard>
  );
}

const s = StyleSheet.create({
  note: { marginTop: space.lg, textAlign: 'center', lineHeight: 17 },
});
