import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useCelebrationPlayback } from './hooks/useCelebrationPlayback';
import { useMilestoneReward } from './hooks/useMilestoneReward';
import { useTodayRefresh } from './hooks/useTodayRefresh';
import { useRestDay } from './hooks/useRestDay';
import { useFrozenDay } from './hooks/useFrozenDay';
import { useUnwellScene } from './hooks/useUnwellScene';
import { useRestReveal } from './hooks/useRestReveal';
import { useFlightKey } from './hooks/useFlightKey';
import { useNoDayAhead } from './hooks/useNoDayAhead';
import { WaterSheetContext } from './hooks/useOpenWaterSheet';
import { useWaterSheet } from '@shared/components/WaterSheet/hooks/useWaterSheet';
import { TodayHeader } from './components/TodayHeader';
import { StepsHero } from './components/StepsHero/StepsHero';
import { RestDayHero } from './components/RestDayHero';
import { UnwellDayHero } from './components/UnwellDayHero/UnwellDayHero';
import { FrozenDayHero } from './components/FrozenDayHero/FrozenDayHero';
import { WeekStrip } from './components/WeekStrip/WeekStrip';
import { RestDayLists } from './components/RestDayLists';
import { UnwellDayLists } from './components/UnwellDayLists';
import { DayLists } from './components/DayLists';
import { CelebrationBurst } from './components/CelebrationBurst';
import WaterSheet from '@shared/components/WaterSheet/WaterSheet';
import { useTodayTips } from './hooks/useTodayTips';
import { TipOverlay } from '@shared/components/TipOverlay/TipOverlay';
import { WaterSplashLayer } from '@shared/components/WaterSplashLayer/WaterSplashLayer';

/** Every section follows the viewed day. */
export default function TodayScreen() {
  const s = useStyles();
  const insets = useSafeAreaInsets();
  const refreshControl = useTodayRefresh();
  useNoDayAhead();
  const rest = useRestDay();
  const frozen = useFrozenDay();
  const unwell = useUnwellScene();
  const { calm, reveal } = useRestReveal(
    rest.isRest || unwell.isUnwell,
    rest.leaving || unwell.leaving,
  );
  const { replayKey, flightKey } = useFlightKey();

  const waterSheet = useWaterSheet();

  // The waypoints for resting wait for the tern to land, and every award waits for the
  // water sheet to close: nothing may open over its modal.
  const { rootRef, heroRef, chipRef, playing, finish } = useCelebrationPlayback(
    rest.holdCelebrations || waterSheet.showing,
  );
  useMilestoneReward(playing !== null || waterSheet.showing);
  // The one-time tips wait for the same things, and for any celebration to finish.
  const tips = useTodayTips({
    rootRef,
    chipRef,
    hold: rest.holdCelebrations || waterSheet.showing || playing !== null,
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
          <ScrollView
            refreshControl={refreshControl}
            contentContainerStyle={s.content}
          >
            {frozen.showScene ? (
              <FrozenDayHero heroRef={heroRef} frozen={frozen} />
            ) : rest.showScene ? (
              <RestDayHero heroRef={heroRef} rest={rest} />
            ) : unwell.showScene ? (
              <UnwellDayHero heroRef={heroRef} unwell={unwell} />
            ) : (
              <StepsHero heroRef={heroRef} replayKey={flightKey} />
            )}
            <WeekStrip
              replayKey={replayKey}
              stripRef={tips.stripRef}
              restRef={tips.restRef}
            />
            {calm && unwell.showScene ? (
              <UnwellDayLists
                onReveal={reveal}
                leaving={unwell.leaving || rest.leaving}
              />
            ) : calm ? (
              <RestDayLists onReveal={reveal} leaving={rest.leaving} />
            ) : (
              <DayLists resting={rest.isRest || unwell.isUnwell} />
            )}
          </ScrollView>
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
