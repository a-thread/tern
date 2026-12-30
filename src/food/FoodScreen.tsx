import React from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Group, FootNote } from '@shared/components/ui';
import { MealGroup } from './components/MealGroup/MealGroup';
import { QuietRow } from './components/QuietRow/QuietRow';
import { DaySwitcher } from './components/DaySwitcher/DaySwitcher';
import { TabHeader } from '@shared/components/TabHeader/TabHeader';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { useFoodRefresh } from './hooks/useFoodRefresh';
import { useSettings } from '../domain/settings/SettingsContext';
import { Meals } from '../domain/food/models/meals';
import { useFood } from '../domain/food/FoodContext';
import WaterSheet from '@shared/components/WaterSheet/WaterSheet';
import { useWaterSheet } from '@shared/components/WaterSheet/hooks/useWaterSheet';
import { WaterButton } from './components/WaterButton/WaterButton';
import { useWater } from '../domain/water/WaterContext';
import { DigestionSection } from './components/DigestionSection/DigestionSection';
import { IntakeBars } from '@shared/components/IntakeBars/IntakeBars';
import { useRootNavigation } from '../navigation/useAppNavigation';
import { TipOverlay } from '@shared/components/TipOverlay/TipOverlay';
import { useFoodTips } from './hooks/useFoodTips';
import { t } from '@shared/i18n/i18n';
import {
  LogRewardLayer,
  LogRewardTarget,
} from '@shared/components/LogReward/LogRewardLayer';
import { LogKind } from '@shared/components/LogReward/models/logKind';
import { useMealLogs } from '@shared/components/LogReward/hooks/useMealLogs';

export default function FoodScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  // Today unless a past day was picked on Home; yesterday can still be filled in.
  const { day, isToday, editable, planning, showToday } = useViewedDay();
  // A day ahead takes food as a plan; nothing else is written there.
  const writable = editable || planning;
  const insets = useSafeAreaInsets();
  const navigation = useRootNavigation();
  const { foodLog, plannedLog, skippedMeals, loadedDay } = useFood();
  const dayLoaded = loadedDay === day;
  const { settings } = useSettings();
  const water = useWater();
  const refreshControl = useFoodRefresh();
  const tips = useFoodTips();
  const waterSheet = useWaterSheet();
  const mealLogs = useMealLogs();

  return (
    <View
      ref={tips.rootRef}
      collapsable={false}
      style={{ flex: 1, backgroundColor: colors.paper, paddingTop: insets.top }}
    >
      <TabHeader
        eyebrow={<DaySwitcher />}
        title={t('food.food.food')}
        // What comes first (a section label, or the water card) brings its own space above it.
        style={s.header}
        accessory={
          <>
            {isToday ? null : (
              <Pressable
                onPress={showToday}
                hitSlop={8}
                style={s.backChip}
                accessibilityRole='button'
              >
                <Text style={s.backText}>{t('food.food.backToToday')}</Text>
              </Pressable>
            )}
            {/* Water lives in a sheet so the meals start higher; a day ahead takes no water. */}
            {water.enabled && !planning ? (
              <WaterButton onPress={waterSheet.open} />
            ) : null}
          </>
        }
      />

      <LogRewardLayer logs={mealLogs} style={s.body}>
        <ScrollView
          refreshControl={refreshControl}
          contentContainerStyle={{
            paddingHorizontal: space.lg,
            paddingBottom: space.lg,
          }}
        >
          <IntakeBars />

          {planning ? <FootNote>{t('food.food.planningNote')}</FootNote> : null}

          {!dayLoaded && (
            // Another day's food never shows under this day's date while it loads.
            <ActivityIndicator
              color={colors.ink3}
              style={{ marginTop: space.xl }}
            />
          )}

          {dayLoaded &&
            !writable &&
            !foodLog.length &&
            !skippedMeals.length && (
              <FootNote>{t('food.food.nothingLoggedThisDay')}</FootNote>
            )}

          {dayLoaded &&
            (writable || foodLog.length > 0 || skippedMeals.length > 0) &&
            Meals.OPTIONS.map(({ key, label }) => (
              <LogRewardTarget key={key} name={`${LogKind.Meals}:${key}`}>
                <MealGroup meal={key} label={label} tips={tips} />
              </LogRewardTarget>
            ))}

          {dayLoaded && (foodLog.length || (writable && plannedLog.length)) ? (
            <Group style={{ marginTop: space.lg }}>
              <QuietRow
                icon='calendar-arrow-right'
                text={t('food.food.copyThisDay')}
                onPress={() => navigation.navigate('CopyFood')}
              />
            </Group>
          ) : null}

          <DigestionSection />

          {settings.showTiers ? (
            <FootNote>
              {settings.showTierNumber
                ? t('food.food.numbersShowProcessingLevel')
                : t('food.food.colorsShowProcessingLevel')}
            </FootNote>
          ) : (
            <FootNote>{t('food.food.nutritionDataFromUsda')}</FootNote>
          )}
        </ScrollView>
      </LogRewardLayer>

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

      <WaterSheet
        visible={waterSheet.visible}
        onClose={waterSheet.close}
        onHidden={waterSheet.hidden}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    header: { paddingBottom: space.sm },
    body: { flex: 1 },
    backChip: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    backText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
  }),
);
