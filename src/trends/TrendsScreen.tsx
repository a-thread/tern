import React, { useOptimistic, useTransition } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { useTheme } from '@shared/theme/useTheme';
import { TabHeader } from '@shared/components/TabHeader/TabHeader';
import { SegmentedControl } from '@shared/components/ui';
import { useDayKey } from '@shared/hooks/useDayKey';
import { monthName } from '@shared/utils/date';
import { TrendRanges, type TrendRange } from '@shared/models/trendRange';
import { Faded } from './components/Faded/Faded';
import { TrendCards } from './components/TrendCards/TrendCards';
import { useSettings } from '../domain/settings/SettingsContext';
import { useTrendsRefresh } from './hooks/useTrendsRefresh';

export default function TrendsScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, updateSettings } = useSettings();
  const range = settings.trendRange;
  const todayKey = useDayKey();
  const { refreshControl, refreshKey } = useTrendsRefresh();
  // Redrawing every card is slow: the picker answers at once, and the cards follow.
  const [picked, setPicked] = useOptimistic(range);
  const [switching, startSwitch] = useTransition();
  const pick = (trendRange: TrendRange) =>
    startSwitch(() => {
      setPicked(trendRange);
      updateSettings({ trendRange });
    });

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <TabHeader eyebrow={monthName(todayKey)} title={t('trends.title')} />

      <SegmentedControl
        options={TrendRanges.ALL}
        label={TrendRanges.tab}
        value={picked}
        onChange={pick}
        style={s.seg}
      />

      <ScrollView
        refreshControl={refreshControl}
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: space.lg,
        }}
      >
        <Faded on={switching}>
          <TrendCards range={range} refreshKey={refreshKey} />
        </Faded>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  // Above the scroller, so the range can be changed from any card.
  seg: {
    marginHorizontal: space.lg,
    marginTop: space.sm,
    marginBottom: space.md,
  },
});
