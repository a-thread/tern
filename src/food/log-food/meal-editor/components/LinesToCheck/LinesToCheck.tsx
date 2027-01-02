import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, space, font } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { GroupLabel } from '@shared/components/ui';
import { t } from '@shared/i18n/i18n';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { TierPicker } from '@/food/components/TierPicker/TierPicker';
import { useSavedMeals } from '@/domain/saved-meals/SavedMealsContext';
import {
  LineProblem,
  type UnreadLine,
} from '@/domain/saved-meals/models/mealDraft';
import { SavedMealLimits } from '@/domain/saved-meals/models/savedMeals';

/** Pasted lines that weren't added, each to finish by hand or leave out. */
export function LinesToCheck({ onFix }: { onFix: (line: UnreadLine) => void }) {
  const s = useStyles();
  const { draft, leaveOutLine, typeLine } = useSavedMeals();
  const { showTiers, showTierNumber } = useFoodDisplay();
  if (!draft?.unread?.length) return null;
  const full = draft.items.length >= SavedMealLimits.MAX_ITEMS;
  return (
    <>
      <GroupLabel>{t('food.linesToCheck.toCheck')}</GroupLabel>
      <View style={s.box}>
        {draft.unread.map((line, i) => {
          // Only the type is missing, so it's picked here.
          const pickType = showTiers && !full && !!line.item;
          const reason = full ? LineProblem.NoRoom : line.reason;
          // There's room again, so there's nothing left to say about it.
          const hasRoomNow = !full && line.reason === LineProblem.NoRoom;
          return (
            <View key={`${line.text}-${i}`}>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.line}>{line.text}</Text>
                  {hasRoomNow ? null : (
                    <Text style={s.reason}>
                      {t(`food.linesToCheck.${reason}`)}
                    </Text>
                  )}
                </View>
                {full || pickType ? null : (
                  <Pressable
                    accessibilityRole='button'
                    accessibilityLabel={t('food.linesToCheck.addLine', {
                      line: line.text,
                    })}
                    onPress={() => onFix(line)}
                    hitSlop={10}
                  >
                    <Text style={s.add}>{t('shared.action.add')}</Text>
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole='button'
                  accessibilityLabel={t('food.linesToCheck.leaveOutLine', {
                    line: line.text,
                  })}
                  onPress={() => leaveOutLine(i)}
                  hitSlop={10}
                >
                  <Text style={s.leaveOut}>
                    {t('food.linesToCheck.leaveOut')}
                  </Text>
                </Pressable>
              </View>
              {pickType ? (
                <View style={s.types}>
                  <TierPicker
                    compact
                    value={null}
                    onChange={(tier) => typeLine(line, tier)}
                    showNumber={showTierNumber}
                  />
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    box: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.coral,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      paddingHorizontal: 13,
      paddingVertical: 11,
    },
    types: { paddingHorizontal: 13, paddingBottom: 11 },
    line: typography.rowTitle,
    reason: { ...typography.small, marginTop: 1 },
    add: { fontFamily: font.semibold, fontSize: 13.5, color: colors.coral },
    leaveOut: typography.meta,
  }),
);
