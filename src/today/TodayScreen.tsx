import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useCelebrationPlayback } from './hooks/useCelebrationPlayback';
import { useMilestoneReward } from './hooks/useMilestoneReward';
import { useTodayRefresh } from './hooks/useTodayRefresh';
import { useCalmDay } from './hooks/useCalmDay';
import { useFrozenDay } from './hooks/useFrozenDay';
import { useRestReveal } from './hooks/useRestReveal';
import { useFlightKey } from './hooks/useFlightKey';
import { useNoDayAhead } from './hooks/useNoDayAhead';
import { WaterSheetContext } from './hooks/useOpenWaterSheet';
import { useWaterSheet } from '@shared/components/WaterSheet/hooks/useWaterSheet';
import { TodayHeader } from './components/TodayHeader/TodayHeader';
import { StepsHero } from './components/StepsHero/StepsHero';
import { CalmDayHero } from './components/CalmDayHero/CalmDayHero';
import { FrozenDayHero } from './components/FrozenDayHero/FrozenDayHero';
import { WeekStrip } from './components/WeekStrip/WeekStrip';
import { CalmDayLists } from './components/CalmDayLists/CalmDayLists';
import { DayLists } from './components/DayLists/DayLists';
import { CelebrationBurst } from './components/CelebrationBurst/CelebrationBurst';
import WaterSheet from '@shared/components/WaterSheet/WaterSheet';
import { useTodayTips } from './hooks/useTodayTips';
import { TipOverlay } from '@shared/components/TipOverlay/TipOverlay';
import { WaterSplashLayer } from '@shared/components/WaterSplashLayer/WaterSplashLayer';
import { LogRewardLayer } from '@shared/components/LogReward/LogRewardLayer';
import { useDayLogs } from '@shared/components/LogReward/hooks/useDayLogs';

export default function TodayScreen() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const refreshControl = useTodayRefresh();
  useNoDayAhead();
  const calmDay = useCalmDay();
  const frozen = useFrozenDay();
  const { calm, reveal } = useRestReveal(
    calmDay.isRest || calmDay.isUnwell,
    calmDay.leaving,
  );
  const { replayKey, flightKey } = useFlightKey();

  const waterSheet = useWaterSheet();
  const dayLogs = useDayLogs();

  // The waypoints for resting wait for the tern to land, and every award waits for the
  // water sheet to close: nothing may open over its modal.
  const { rootRef, heroRef, chipRef, playing, finish } = useCelebrationPlayback(
    calmDay.holdCelebrations || waterSheet.showing,
  );
  useMilestoneReward(playing !== null || waterSheet.showing);
  // The one-time tips wait for the same things, and for any celebration to finish.
  const tips = useTodayTips({
    rootRef,
    chipRef,
    hold: calmDay.holdCelebrations || waterSheet.showing || playing !== null,
  });

  return (
    <WaterSheetContext.Provider value={waterSheet.open}>
      <View
        ref={rootRef}
        collapsable={false}
        style={[s.root, { paddingTop: insets.top }]}
      >
        <TodayHeader chipRef={chipRef} gearRef={tips.gearRef} />

        {/* Drinks logged from the lists splash over the whole scroll area, not clipped to their card. */}
        <WaterSplashLayer style={s.splashLayer}>
          <LogRewardLayer logs={dayLogs} style={s.splashLayer}>
            <ScrollView
              refreshControl={refreshControl}
              contentContainerStyle={s.content}
            >
              {frozen.showScene && (
                <FrozenDayHero heroRef={heroRef} frozen={frozen} />
              )}
              {!frozen.showScene && calmDay.showScene && (
                <CalmDayHero heroRef={heroRef} calm={calmDay} />
              )}
              {!frozen.showScene && !calmDay.showScene && (
                <StepsHero heroRef={heroRef} replayKey={flightKey} />
              )}
              <WeekStrip
                replayKey={replayKey}
                stripRef={tips.stripRef}
                restRef={tips.restRef}
              />
              {calm ? (
                <CalmDayLists
                  kind={calmDay.kind}
                  onReveal={reveal}
                  leaving={calmDay.leaving}
                />
              ) : (
                <DayLists resting={calmDay.isRest || calmDay.isUnwell} />
              )}
            </ScrollView>
          </LogRewardLayer>
        </WaterSplashLayer>

        {playing ? (
          <CelebrationBurst playing={playing} onDone={finish} />
        ) : null}
        {tips.shown && tips.text ? (
          <TipOverlay
            rect={tips.shown.rect}
            lead={tips.text.lead}
            rest={tips.text.rest}
            position={tips.shown.position}
            total={tips.shown.total}
            onGotIt={tips.gotIt}
            onSkip={tips.skipAll}
          />
        ) : null}
      </View>
      <WaterSheet
        visible={waterSheet.visible}
        onClose={waterSheet.close}
        onHidden={waterSheet.hidden}
      />
    </WaterSheetContext.Provider>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.paper },
    splashLayer: { flex: 1 },
    content: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  }),
);
