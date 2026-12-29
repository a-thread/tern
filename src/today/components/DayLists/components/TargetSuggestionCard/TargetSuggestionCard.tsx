import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { GroupLabel } from '@shared/components/ui';
import { PaceReason } from '@shared/components/PaceReason/PaceReason';
import { useSettings } from '@/domain/settings/SettingsContext';
import { useAdaptiveTarget } from '@/domain/food/hooks/useAdaptiveTarget';
import { t } from '@shared/i18n/i18n';
import { formatNumber } from '@shared/i18n/formatNumber';
import {
  EnergyStatus,
  AdaptiveTarget,
} from '@/domain/food/models/energyBalance';

/** Only when worth making and unanswered this week. */
export function TargetSuggestionCard() {
  const s = useStyles();
  const { settings } = useSettings();
  const adaptive = useAdaptiveTarget();
  const e = adaptive.estimate;
  if (adaptive.suggestion === null || e?.status !== EnergyStatus.Ready)
    return null;

  return (
    <>
      <GroupLabel>
        {t('today.targetSuggestionCard.yourCalorieTarget')}
      </GroupLabel>
      <View style={s.card}>
        <Text style={s.title}>
          {t('today.targetSuggestionCard.yourTargetCouldBe', {
            suggestion: formatNumber(adaptive.suggestion),
            calorieTarget: formatNumber(settings.calorieTarget),
          })}
        </Text>
        <PaceReason gap={adaptive.paceGap} style={s.sub} />
        <Text style={s.sub}>
          {t('today.targetSuggestionCard.whyYoureSeeingThis', {
            kcal: formatNumber(e.kcal),
            windowDays: AdaptiveTarget.WINDOW_DAYS,
          })}
        </Text>
        <Text style={s.sub}>
          {t('today.targetSuggestionCard.onlyASuggestion')}
        </Text>
        <View style={s.actions}>
          <Pressable
            style={s.use}
            onPress={adaptive.apply}
            accessibilityRole='button'
          >
            <Text style={s.useText}>
              {t('today.targetSuggestionCard.use', {
                suggestion: formatNumber(adaptive.suggestion),
              })}
            </Text>
          </Pressable>
          <Pressable
            onPress={adaptive.dismiss}
            hitSlop={8}
            accessibilityRole='button'
          >
            <Text style={s.notNow}>{t('shared.action.notNow')}</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={adaptive.turnOff}
          hitSlop={8}
          style={s.off}
          accessibilityRole='button'
        >
          <Text style={s.offText}>
            {t('today.targetSuggestionCard.turnOff')}
          </Text>
        </Pressable>
        <Text style={s.hint}>
          {t('today.targetSuggestionCard.turnBackOnIn')}
        </Text>
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    title: { fontFamily: font.semibold, fontSize: 14, color: colors.ink },
    sub: {
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink2,
      marginTop: space.xs,
    },
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      marginTop: space.md,
    },
    use: {
      backgroundColor: colors.coralFill,
      borderRadius: radius.md,
      paddingHorizontal: 14,
      paddingVertical: space.sm,
    },
    useText: { fontFamily: font.bold, fontSize: 13, color: colors.onAction },
    off: { alignSelf: 'flex-start', marginTop: space.md },
    offText: {
      fontFamily: font.medium,
      fontSize: 13,
      color: colors.ink2,
      textDecorationLine: 'underline',
    },
    hint: {
      fontFamily: font.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.ink2,
      marginTop: 2,
    },
    notNow: { fontFamily: font.medium, fontSize: 13, color: colors.ink2 },
  }),
);
