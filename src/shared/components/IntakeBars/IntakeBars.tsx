import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { GroupLabel, InfoDot, ProgressBar } from '@shared/components/ui';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import {
  macroFill,
  MINIMUM_MARK,
  minimumFill,
  resolveZone,
  zoneScale,
  zoneStatus,
} from '@/domain/food/models/intakeZone';
import { percentsFromMacros } from '@/domain/food/models/macroSplit';
import { dayTotals, fiberTotal } from '@/domain/food/models/foodEntry';
import { fiberText } from '@/domain/food/models/fiberText';
import { useFood } from '@/domain/food/FoodContext';
import { tierShares } from './models/tierShares';
import { NovaInfoSheet } from '../NovaInfoSheet/NovaInfoSheet';
import { IntakeInfoSheet } from './components/IntakeInfoSheet/IntakeInfoSheet';
import { IntakeInfoKind } from './components/IntakeInfoSheet/models/intakeInfoCopy';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { IntakePage } from './models/intakePage';
import { useViewedDay } from '@/shared/state/ViewedDayContext';
import { dayWord } from '@/shared/utils/date';
import { t } from '../../i18n/i18n';
import { formatNumber } from '../../i18n/formatNumber';

const MACROS = [
  { key: 'protein', label: t('shared.intakeBars.protein'), color: 'kelp' },
  { key: 'carbs', label: t('shared.intakeBars.carbs'), color: 'glacierDeep' },
  { key: 'fat', label: t('shared.intakeBars.fat'), color: 'sunDeep' },
] as const;

/** Neutral by design: nothing turns red and going past a target is never flagged. */
export function IntakeBars() {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const { foodLog: entries } = useFood();
  const totals = dayTotals(entries);
  const { settings } = useSettings();
  const {
    showCalories,
    showMacros,
    showFiber,
    showTiers,
    tracksCalories,
    hasIntakeSummary,
  } = useFoodDisplay();
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(0);
  const [info, setInfo] = useState<IntakeInfoKind | null>(null);
  const [novaOpen, setNovaOpen] = useState(false);
  const navigation = useRootNavigation();
  const { day, today } = useViewedDay();

  // Each page's own height, so the card is only as tall as the page showing.
  const [heights, setHeights] = useState<Record<string, number>>({});

  if (!settings.showIntakeBars || !hasIntakeSummary) return null;

  // Macros first (while tracked); the processing split only when processing levels are shown;
  // calories last.
  const pages: IntakePage[] = [
    ...(showMacros || showFiber ? [IntakePage.Macros] : []),
    ...(showTiers ? [IntakePage.Processing] : []),
    ...(showCalories ? [IntakePage.Calories] : []),
  ];
  if (!pages.length) return null;
  const shares = tierShares(entries, tracksCalories);
  const zone = resolveZone(settings.calorieZone, settings.calorieTarget);
  const scale = zoneScale(totals.calories, zone);
  const status = zoneStatus(totals.calories, zone);
  const splitPct = percentsFromMacros(settings.macroTargets);

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (width > 0) setPage(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  return (
    <>
      <GroupLabel>
        {t('shared.intakeBars.sNutrition', { dayWord: dayWord(day, today) })}
      </GroupLabel>
      <View style={s.card}>
        {/* Measured on the scroller itself (inside the card padding), so each page is exactly one viewport wide. */}
        <ScrollView
          horizontal
          pagingEnabled
          onLayout={onLayout}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onScrollEnd}
          scrollEnabled={pages.length > 1}
          style={
            heights[pages[page]] ? { height: heights[pages[page]] } : undefined
          }
        >
          {pages.map((p) => (
            <View
              key={p}
              style={{ width: width || undefined, alignSelf: 'flex-start' }}
              onLayout={(e) => {
                const h = Math.ceil(e.nativeEvent.layout.height);
                setHeights((prev) =>
                  prev[p] === h ? prev : { ...prev, [p]: h },
                );
              }}
            >
              {p === IntakePage.Calories ? (
                <View>
                  <View style={s.titleRow}>
                    <Text style={s.title}>
                      {t('shared.intakeBars.calories')}
                    </Text>
                    <InfoDot
                      label={t('shared.intakeBars.aboutYourTargetZone')}
                      onPress={() => setInfo(IntakeInfoKind.Calories)}
                    />
                  </View>
                  <View style={s.track}>
                    <View
                      style={[
                        s.zone,
                        {
                          left: `${scale.zoneStart * 100}%`,
                          width: `${(scale.zoneEnd - scale.zoneStart) * 100}%`,
                        },
                      ]}
                    />
                    <View
                      style={[
                        s.fill,
                        { width: `${Math.max(scale.fill, 0.02) * 100}%` },
                      ]}
                    />
                    <Text
                      style={[
                        s.zoneLabel,
                        { left: `${scale.zoneStart * 100}%` },
                      ]}
                    >
                      {t('shared.intakeBars.targetZone')}
                    </Text>
                  </View>
                  <View style={s.ends}>
                    <Text style={s.now}>
                      {t('shared.intakeBars.cal', {
                        calories: formatNumber(Math.round(totals.calories)),
                      })}
                    </Text>
                    <Text style={s.end}>
                      {formatNumber(zone.min)} – {formatNumber(zone.max)}
                    </Text>
                  </View>
                  <Text style={s.status}>
                    {status.kind === 'in'
                      ? t('shared.intakeBars.withinYourZone')
                      : status.kind === 'below'
                        ? t('shared.intakeBars.belowYourZoneSo')
                        : t('shared.intakeBars.aboveYourZone')}
                  </Text>
                </View>
              ) : p === IntakePage.Processing ? (
                <View>
                  <View style={s.titleRow}>
                    <Text style={s.title}>
                      {t('shared.intakeBars.processingLevels')}
                    </Text>
                    <InfoDot
                      label={t('shared.intakeBars.aboutNovaProcessingLevels')}
                      onPress={() => setNovaOpen(true)}
                    />
                  </View>
                  {shares.map((g) => (
                    <View key={g.key} style={{ marginTop: space.sm }}>
                      <View style={s.macroTop}>
                        <Text style={s.macroLabel}>{g.label}</Text>
                        <Text style={s.macroSub}>
                          {showCalories
                            ? t('shared.intakeBars.cal2', {
                                calories: formatNumber(Math.round(g.calories)),
                                percent: Math.round(g.share * 100),
                              })
                            : `${Math.round(g.share * 100)}%`}
                        </Text>
                      </View>
                      <ProgressBar
                        value={g.share}
                        color={tierColors[g.tiers[0]]}
                        height={5}
                      />
                    </View>
                  ))}
                </View>
              ) : (
                <View>
                  <View style={s.titleRow}>
                    <Text style={s.title}>
                      {showMacros
                        ? t('shared.intakeBars.macros')
                        : t('shared.intakeBars.fiber')}
                    </Text>
                    {showMacros ? (
                      <InfoDot
                        label={t('shared.intakeBars.aboutYourMacroTargets')}
                        onPress={() => setInfo(IntakeInfoKind.Macros)}
                      />
                    ) : (
                      // Fiber alone: its total sits beside the title rather than repeating it.
                      <Text style={s.macroSub}>
                        {fiberText(fiberTotal(entries))}
                      </Text>
                    )}
                  </View>
                  {(showMacros ? MACROS : []).map(({ key, label, color }) => {
                    const target = settings.macroTargets[key];
                    const minimum =
                      key === 'protein' && settings.proteinAsMinimum;
                    return (
                      <View key={key} style={{ marginTop: space.sm }}>
                        <View style={s.macroTop}>
                          <Text style={s.macroLabel}>
                            {label}
                            {minimum ? t('shared.intakeBars.min') : ''}
                            <Text style={s.pct}>{`  ${splitPct[key]}%`}</Text>
                          </Text>
                          <Text style={s.macroSub}>
                            {Math.round(totals[key])} / {target} g
                          </Text>
                        </View>
                        <View>
                          <ProgressBar
                            value={
                              minimum
                                ? minimumFill(totals[key], target)
                                : macroFill(totals[key], target)
                            }
                            color={colors[color]}
                            height={5}
                          />
                          {minimum ? (
                            <View
                              style={[
                                s.mark,
                                { left: `${MINIMUM_MARK * 100}%` },
                              ]}
                            />
                          ) : null}
                        </View>
                      </View>
                    );
                  })}
                  {showMacros && showFiber ? (
                    // No target and no bar: fiber is a number to notice, not a goal to fill.
                    <View style={[s.macroTop, { marginTop: space.sm }]}>
                      <Text style={s.macroLabel}>
                        {t('shared.intakeBars.fiber')}
                      </Text>
                      <Text style={s.macroSub}>
                        {fiberText(fiberTotal(entries))}
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}
            </View>
          ))}
        </ScrollView>

        {pages.length > 1 ? (
          <View style={s.dots}>
            {pages.map((p, i) => (
              <View key={p} style={[s.dot, i === page && s.dotOn]} />
            ))}
          </View>
        ) : null}

        <NovaInfoSheet
          visible={novaOpen}
          onClose={() => setNovaOpen(false)}
          footnote={t('shared.intakeBars.theBarsShowEach')}
        />
        <IntakeInfoSheet
          kind={info ?? IntakeInfoKind.Calories}
          proteinAsMinimum={settings.proteinAsMinimum}
          visible={info !== null}
          onClose={() => setInfo(null)}
          onAction={() => {
            setInfo(null);
            navigation.navigate('Settings', { screen: 'Targets' });
          }}
        />
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
      marginTop: space.xs,
    },
    title: { fontFamily: font.semibold, fontSize: 13.5, color: colors.ink },
    status: { ...typography.caption, marginTop: 6 },
    pct: { fontFamily: font.body, fontSize: 11.5, color: colors.ink3 },
    mark: {
      position: 'absolute',
      top: -3,
      width: 2,
      height: 11,
      borderRadius: 1,
      backgroundColor: colors.ink2,
    },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    track: {
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.progressTrack,
      marginTop: 26,
      marginBottom: 8,
    },
    fill: {
      position: 'absolute',
      left: 0,
      top: 0,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.aurora,
    },
    zone: {
      position: 'absolute',
      top: -3,
      height: 14,
      borderRadius: 5,
      backgroundColor: colors.auroraTint,
    },
    zoneLabel: {
      position: 'absolute',
      top: -20,
      ...typography.small,
      color: colors.aurora,
    },
    ends: { flexDirection: 'row', justifyContent: 'space-between' },
    now: { fontFamily: font.semibold, fontSize: 12, color: colors.ink },
    end: { fontFamily: font.body, fontSize: 11.5, color: colors.ink3 },
    macroTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    macroLabel: { fontFamily: font.body, fontSize: 12.5, color: colors.ink },
    macroSub: typography.caption,
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 5,
      marginTop: space.md,
    },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.controlOff,
    },
    dotOn: { backgroundColor: colors.ink },
  }),
);
