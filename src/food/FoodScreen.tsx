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
import {
  Group,
  GroupLabel,
  FootNote,
  Chevron,
  Icon,
  type IconName,
} from '@shared/components/ui';
import { SwipeToRemove } from './components/SwipeToRemove/SwipeToRemove';
import { DaySwitcher } from './components/DaySwitcher/DaySwitcher';
import { TabHeader } from '@shared/components/TabHeader/TabHeader';
import { useViewedDay } from '@shared/state/ViewedDayContext';
import { usePullToRefresh } from '@shared/hooks/usePullToRefresh';
import { useToast } from '@shared/state/ToastContext';
import { useSettings } from '../domain/settings/SettingsContext';
import { mealTotals, Meals } from '../domain/food/models/meals';
import { type FoodEntry } from '../domain/food/models/foodEntry';
import { servingsText } from '../domain/food/models/servings';
import { useFood } from '../domain/food/FoodContext';
import { useFoodDisplay } from '../domain/food/hooks/useFoodDisplay';
import WaterSheet from '@shared/components/WaterSheet/WaterSheet';
import { useWaterSheet } from '@shared/components/WaterSheet/hooks/useWaterSheet';
import { WaterButton } from './components/WaterButton/WaterButton';
import { useWater } from '../domain/water/WaterContext';
import { useMealCheckIns } from '../domain/meal-check-ins/MealCheckInsContext';
import { useDigestion } from '../domain/digestion/DigestionContext';
import { MealCheckInRow } from './components/MealCheckInRow/MealCheckInRow';
import { DigestionSection } from './components/DigestionSection/DigestionSection';
import { TierDot } from '@shared/components/TierDot';
import { IntakeBars } from '@shared/components/IntakeBars/IntakeBars';
import { useRootNavigation } from '../navigation/useAppNavigation';
import { TipOverlay } from '@shared/components/TipOverlay/TipOverlay';
import { useFoodTips } from './hooks/useFoodTips';
import { t } from '@shared/i18n/i18n';

export default function FoodScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  // Today unless a past day was picked on Home; yesterday can still be filled in.
  const { day, isToday, editable, planning, showToday } = useViewedDay();
  // A day ahead takes food as a plan; nothing else is written there.
  const writable = editable || planning;
  const when = isToday ? t('shared.when.today') : t('shared.when.yesterday');
  const insets = useSafeAreaInsets();
  const navigation = useRootNavigation();
  const {
    foodLog,
    plannedLog,
    workingLog,
    skippedMeals,
    loadedDay,
    setMealSkipped,
    removeFoodEntry,
    addFoodEntry,
    markEaten,
    markMealEaten,
    reload: reloadFood,
  } = useFood();
  const dayLoaded = loadedDay === day;
  const { settings } = useSettings();
  const { showCalories } = useFoodDisplay();
  const water = useWater();
  const mealCheckIns = useMealCheckIns();
  const digestion = useDigestion();
  const refreshControl = usePullToRefresh([
    reloadFood,
    water.reload,
    mealCheckIns.reload,
    digestion.reload,
  ]);
  const toast = useToast();
  const tips = useFoodTips();
  const waterSheet = useWaterSheet();

  // A swipe removes at once, so the toast offers it back (as a new entry in the same meal,
  // still planned if it was).
  const removeWithUndo = ({ id, ...entry }: FoodEntry) => {
    removeFoodEntry(id);
    toast.show(t('food.food.removed', { name: entry.name }), {
      label: t('shared.action.undo'),
      onPress: () => addFoodEntry(entry),
    });
  };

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

      <ScrollView
        refreshControl={refreshControl}
        contentContainerStyle={{
          paddingHorizontal: space.lg,
          paddingBottom: space.lg,
        }}
      >
        <IntakeBars />

        {planning ? <FootNote>{t('food.food.planningNote')}</FootNote> : null}

        {!dayLoaded ? (
          // Another day's food never shows under this day's date while it loads.
          <ActivityIndicator
            color={colors.ink3}
            style={{ marginTop: space.xl }}
          />
        ) : !writable && !foodLog.length && !skippedMeals.length ? (
          <FootNote>{t('food.food.nothingLoggedThisDay')}</FootNote>
        ) : (
          Meals.OPTIONS.map(({ key, label }) => {
            const items = foodLog.filter((f) => f.meal === key);
            // Before yesterday a plan that wasn't eaten is just left out.
            const planned = writable
              ? plannedLog.filter((f) => f.meal === key)
              : [];
            const cals = Math.round(mealTotals(workingLog, key));
            const core = Meals.CORE.includes(key);
            const skipped = skippedMeals.includes(key);
            const name = label.toLowerCase();
            // A meal with food in it can be checked in on (a past day shows only one that was).
            const showCheckIn =
              mealCheckIns.enabled &&
              items.length > 0 &&
              (editable || mealCheckIns.forMeal(key) !== undefined);
            // Before yesterday a day is only looked at: meals with nothing in them are left out.
            if (!writable && !items.length && !skipped) return null;
            return (
              <View key={key}>
                <GroupLabel>
                  {showCalories ? `${label} · ${cals}` : label}
                </GroupLabel>
                <Group>
                  {[
                    ...(skipped && !items.length
                      ? [
                          editable ? (
                            <SkippedRow
                              key='skipped'
                              text={t('food.food.no', { name, when })}
                              onUndo={() => setMealSkipped(key, false)}
                            />
                          ) : (
                            <SkippedRow
                              key='skipped'
                              text={t('food.food.no2', { name })}
                            />
                          ),
                        ]
                      : []),
                    ...items.map((item) =>
                      editable ? (
                        // The first food is where the swipe tip points.
                        <View
                          key={item.id}
                          ref={
                            item.id === tips.firstFoodId
                              ? tips.firstFoodRef
                              : undefined
                          }
                          collapsable={false}
                        >
                          <SwipeToRemove onRemove={() => removeWithUndo(item)}>
                            <FoodRow
                              item={item}
                              showTiers={settings.showTiers}
                              showTierNumber={settings.showTierNumber}
                              showCalories={showCalories}
                              onPress={() =>
                                navigation.navigate('EditFood', {
                                  entryId: item.id,
                                })
                              }
                            />
                          </SwipeToRemove>
                        </View>
                      ) : (
                        <FoodRow
                          key={item.id}
                          item={item}
                          showTiers={settings.showTiers}
                          showTierNumber={settings.showTierNumber}
                          showCalories={showCalories}
                        />
                      ),
                    ),
                    ...planned.map((item) => (
                      <SwipeToRemove
                        key={item.id}
                        onRemove={() => removeWithUndo(item)}
                      >
                        <FoodRow
                          item={item}
                          showTiers={settings.showTiers}
                          showTierNumber={settings.showTierNumber}
                          showCalories={showCalories}
                          onPress={() =>
                            navigation.navigate('EditFood', {
                              entryId: item.id,
                            })
                          }
                          // Planned food counts only once it's marked eaten, on the day or after.
                          onAte={
                            editable ? () => markEaten(item.id) : undefined
                          }
                        />
                      </SwipeToRemove>
                    )),
                    // One tap for a meal eaten as planned.
                    ...(editable && planned.length > 1
                      ? [
                          <QuietRow
                            key='ate-all'
                            icon='check-all'
                            text={t('food.food.ateAll')}
                            accessibilityLabel={t('food.food.markAllAte', {
                              name,
                            })}
                            onPress={() => markMealEaten(key)}
                          />,
                        ]
                      : []),
                    ...(showCheckIn
                      ? [<MealCheckInRow key='check-in' meal={key} />]
                      : []),
                    ...(writable
                      ? [
                          <AddRow
                            key='add'
                            onPress={() =>
                              navigation.navigate('LogFood', { meal: key })
                            }
                          />,
                        ]
                      : []),
                    ...(!writable
                      ? []
                      : (planning ? planned : items).length
                        ? [
                            <QuietRow
                              key='save'
                              icon='bookmark-outline'
                              text={t('food.food.saveAsMeal')}
                              onPress={() =>
                                navigation.navigate('SaveMeal', { meal: key })
                              }
                            />,
                          ]
                        : // A meal with a plan in it isn't one to mark as "nothing".
                          core && !skipped && !planning && !planned.length
                          ? [
                              // The first open meal's is where the "counts as logged" tip points.
                              <View
                                key='skip'
                                ref={
                                  key === tips.skipMeal
                                    ? tips.skipMealRef
                                    : undefined
                                }
                                collapsable={false}
                              >
                                <SkipMealRow
                                  text={t('food.food.no', { name, when })}
                                  onPress={() => setMealSkipped(key, true)}
                                />
                              </View>,
                            ]
                          : []),
                    ...(items.length || planned.length
                      ? [
                          <QuietRow
                            key='copy'
                            icon='content-copy'
                            text={t('food.food.copyToAnotherDay')}
                            onPress={() =>
                              navigation.navigate('CopyFood', { meal: key })
                            }
                          />,
                        ]
                      : []),
                  ]}
                </Group>
              </View>
            );
          })
        )}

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

function FoodRow({
  item,
  showTiers,
  showTierNumber,
  showCalories,
  onPress,
  onAte,
}: {
  item: FoodEntry;
  showTiers: boolean;
  showTierNumber: boolean;
  showCalories: boolean;
  /** Leave out on a day that can only be looked at. */
  onPress?: () => void;
  /** For planned food that can be marked eaten. */
  onAte?: () => void;
}) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={[s.foodRow, item.planned && s.plannedRow]}
      android_ripple={onPress ? { color: colors.doveTint } : undefined}
      onPress={onPress}
      disabled={!onPress}
    >
      {showTiers ? (
        <TierDot
          tier={item.tier}
          color={tierColors[item.tier]}
          showNumber={showTierNumber}
        />
      ) : null}
      <View style={{ flex: 1 }}>
        <Text style={s.foodName}>{item.name}</Text>
        <Text style={s.foodSub}>
          {item.planned ? t('food.food.planned') : ''}
          {servingsText(item.servings, item.servingLabel)}
          {item.tierOverridden ? t('food.food.custom') : ''}
        </Text>
      </View>
      {onAte ? (
        <Pressable
          onPress={onAte}
          hitSlop={8}
          style={s.ateChip}
          accessibilityRole='button'
          accessibilityLabel={t('food.food.markAte', { name: item.name })}
        >
          <Text style={s.ateText}>{t('food.food.ateThis')}</Text>
        </Pressable>
      ) : null}
      {showCalories ? (
        <Text style={s.foodCals}>
          {Math.round(item.calories * item.servings)}
        </Text>
      ) : null}
      {onPress ? <Chevron /> : null}
    </Pressable>
  );
}

function AddRow({ onPress }: { onPress: () => void }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={s.foodRow}
      android_ripple={{ color: colors.coralTint }}
      onPress={onPress}
    >
      <Icon name='plus' size={15} color={colors.coral} />
      <Text style={[s.foodName, { color: colors.coral }]}>
        {t('food.food.addFood')}
      </Text>
    </Pressable>
  );
}

/** A quiet row under a meal's foods: save, copy, or mark the plan eaten. */
function QuietRow({
  icon,
  text,
  accessibilityLabel,
  onPress,
}: {
  icon: IconName;
  text: string;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={s.foodRow}
      android_ripple={{ color: colors.doveTint }}
      onPress={onPress}
      accessibilityRole='button'
      accessibilityLabel={accessibilityLabel}
    >
      <Icon name={icon} size={15} color={colors.ink2} />
      <Text style={[s.foodName, { color: colors.ink2 }]}>{text}</Text>
    </Pressable>
  );
}

/** Counts toward "all meals" like food, so a complete log never means eating more. */
function SkipMealRow({ text, onPress }: { text: string; onPress: () => void }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <Pressable
      style={s.foodRow}
      android_ripple={{ color: colors.doveTint }}
      onPress={onPress}
      accessibilityRole='button'
    >
      <Icon name='minus' size={15} color={colors.ink2} />
      <Text style={[s.foodName, { color: colors.ink2 }]}>{text}</Text>
    </Pressable>
  );
}

function SkippedRow({ text, onUndo }: { text: string; onUndo?: () => void }) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.foodRow}>
      <View style={{ flex: 1 }}>
        <Text style={s.foodName}>{text}</Text>
        <Text style={s.foodSub}>{t('food.food.countsAsLogged')}</Text>
      </View>
      {onUndo ? (
        <Pressable onPress={onUndo} hitSlop={8} accessibilityRole='button'>
          <Text style={[s.foodCals, { color: colors.coral }]}>
            {t('shared.action.undo')}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    header: { paddingBottom: 0 },
    backChip: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    backText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    foodRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    // Dimmed, not hidden: a plan is there to follow, it just doesn't count yet.
    plannedRow: { opacity: 0.6 },
    ateChip: {
      backgroundColor: colors.coralTint,
      borderRadius: radius.md,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    ateText: { fontFamily: font.semibold, fontSize: 12, color: colors.coral },
    foodName: typography.rowTitle,
    foodSub: { ...typography.small, marginTop: 1 },
    foodCals: typography.caption,
  }),
);
