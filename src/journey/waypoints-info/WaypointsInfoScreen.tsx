import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PopupCard, popup } from '@shared/components/PopupCard/PopupCard';
import { gradients } from '@shared/theme';
import { useDayKey } from '@shared/hooks/useDayKey';
import { formatShortDate } from '@shared/utils/date';
import { useWaypoints } from '../../domain/waypoints/WaypointsContext';
import { useActivity } from '../../domain/activity/ActivityContext';
import { waypointStats } from './models/waypointStats';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';

export default function WaypointsInfoScreen() {
  const { waypoints, events } = useWaypoints();
  const { streak } = useActivity();
  const today = useDayKey();
  const stats = waypointStats(events, today);

  return (
    <PopupCard colors={gradients.journey} journeyLink={false}>
      <Text style={popup.label}>
        {t('journey.waypointsInfo.yourWaypoints')}
      </Text>
      <Text style={popup.big}>{formatNumber(waypoints)}</Text>
      <Text style={popup.label}>
        {t('journey.waypointsInfo.earnedOn', { count: stats.days })}
      </Text>

      <View style={popup.section}>
        <Text style={popup.sectionTitle}>
          {t('journey.waypointsInfo.howItWorks')}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.waypointsInfo.youEarnWaypointsFor')}
        </Text>
        <Text style={[popup.lineText, s.line]}>
          {t('journey.waypointsInfo.aDayCountsOnce')}
        </Text>
        {/* The streak reads the phone's step history; waypoints only come on days Tern is opened. */}
        {streak > stats.days ? (
          <Text style={[popup.lineText, s.line]}>
            {t('journey.waypointsInfo.yourDayStreakCan', { count: streak })}
          </Text>
        ) : null}
      </View>

      {stats.best ? (
        <View style={popup.section}>
          <Text style={popup.sectionTitle}>
            {t('journey.waypointsInfo.soFar')}
          </Text>
          <View style={popup.line}>
            <Text style={popup.lineText}>
              {t('journey.waypointsInfo.last7Days')}
            </Text>
            <Text style={[popup.lineText, popup.gold]}>
              {`+${formatNumber(stats.thisWeek)}`}
            </Text>
          </View>
          <View style={popup.line}>
            <Text style={popup.lineText}>
              {t('journey.waypointsInfo.bestDay', {
                shortDate: formatShortDate(stats.best.day),
              })}
            </Text>
            <Text style={[popup.lineText, popup.gold]}>
              {`+${formatNumber(stats.best.points)}`}
            </Text>
          </View>
        </View>
      ) : null}
    </PopupCard>
  );
}

const s = StyleSheet.create({
  line: { lineHeight: 18, paddingVertical: 3 },
});
