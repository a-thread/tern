import React from 'react';
import { StyleSheet, View } from 'react-native';

import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Row, Icon } from '@shared/components/ui';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { useFoodDisplay } from '@/domain/food/hooks/useFoodDisplay';
import { TierDot } from '@shared/components/TierDot/TierDot';
import { FoodSource } from '@/domain/food/models/foodSource';
import { t } from '@shared/i18n/i18n';

const SOURCE_TAG: Record<FoodSource, string> = {
  [FoodSource.Mine]: t('food.foodResultRow.yourFood'),
  [FoodSource.Common]: t('food.foodResultRow.common'),
  [FoodSource.Usda]: 'USDA',
  [FoodSource.Off]: t('food.foodResultRow.packaged'),
};

/** No amount: the list shouldn't promise a serving the details screen may not open on. */
export function resultSubline(
  r: SearchResult,
  from: FoodSource | undefined,
): string {
  return [from ? SOURCE_TAG[from] : undefined, r.brand ?? r.detail]
    .filter(Boolean)
    .join(' · ');
}

/** One food from a search or your history: its type dot, name, where it's from, and a plus to add it. */
export function FoodResultRow({
  result,
  from,
  onPress,
}: {
  result: SearchResult;
  /** Shown as a small tag in the search list; left out where the source is obvious. */
  from?: FoodSource;
  onPress: () => void;
}) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const { showTiers, showTierNumber } = useFoodDisplay();
  function tierIcon() {
    if (!showTiers) return undefined;
    // No suggestion yet: an empty slot keeps names lined up; the type is chosen when logging.
    if (result.tier === null) return <View style={s.tierSlot} />;
    return (
      <TierDot
        tier={result.tier}
        color={tierColors[result.tier]}
        showNumber={showTierNumber}
      />
    );
  }
  return (
    <Row
      icon={tierIcon()}
      title={result.name}
      sub={resultSubline(result, from) || undefined}
      onPress={onPress}
      right={
        <View style={s.plusBtn}>
          <Icon name='plus' size={14} color={colors.coral} />
        </View>
      }
    />
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    plusBtn: {
      width: 25,
      height: 25,
      borderRadius: 8,
      backgroundColor: colors.coralTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tierSlot: {
      width: 19,
      height: 19,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
  }),
);
