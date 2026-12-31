import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PopupCard, popup } from '@shared/components/PopupCard/PopupCard';
import { gradients } from '@shared/theme';
import { useToast } from '@shared/state/ToastContext';
import {
  MigrationPhase,
  MigrationRoute,
} from '../../domain/waypoints/models/migrationRoute';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

const km = (n: number) => `${formatNumber(n)} km`;

export default function RouteInfoScreen() {
  const toast = useToast();
  const { PHASE_KM, KM_PER_WAYPOINT, SOURCES, STOPS } = MigrationRoute;
  const total = STOPS[STOPS.length - 1].km;

  const open = (url: string) =>
    Linking.openURL(url).catch((e) => {
      console.warn('Could not open the paper', e);
      toast.show(t('journey.routeInfo.couldntOpenThePaper'));
    });

  return (
    <PopupCard colors={gradients.journey} journeyLink={false}>
      <Text style={popup.title} accessibilityRole='header'>
        {t('journey.routeInfo.aRealTernsRoute')}
      </Text>
      <Text style={popup.label}>
        {t('journey.routeInfo.stops', { stops: STOPS.length, km: km(total) })}
      </Text>

      <View style={popup.section}>
        <Text style={popup.sectionTitle}>
          {t('journey.routeInfo.whereItComesFrom')}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.routeInfo.in2007ScientistsFitted')}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.routeInfo.eachPartOfThe', {
            km: km(PHASE_KM[MigrationPhase.South]),
            km2: km(PHASE_KM[MigrationPhase.Winter]),
            km3: km(PHASE_KM[MigrationPhase.North]),
          })}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.routeInfo.eachWaypointCarriesYour', {
            kmPerWaypoint: KM_PER_WAYPOINT,
          })}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.routeInfo.theStopsAreReal')}
        </Text>
      </View>

      <View style={popup.section}>
        <Text style={popup.sectionTitle}>{t('journey.routeInfo.sources')}</Text>
        {SOURCES.map((source) => (
          <Pressable
            key={source.url}
            onPress={() => open(source.url)}
            hitSlop={6}
            accessibilityRole='link'
            accessibilityLabel={t('journey.routeInfo.opensThePaper', {
              cite: source.cite,
              title: source.title,
            })}
          >
            <Text style={[popup.lineText, s.line]}>
              <Text style={s.cite}>{source.cite}</Text>
              {` · ${source.title}`}
            </Text>
          </Pressable>
        ))}
      </View>
    </PopupCard>
  );
}

const s = StyleSheet.create({
  line: { lineHeight: 18, paddingVertical: 3 },
  cite: { ...popup.gold, textDecorationLine: 'underline' },
});
