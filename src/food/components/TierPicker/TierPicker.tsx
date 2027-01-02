import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import type { Tier } from '@/domain/food/models/foodEntry';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { TierDot } from '@shared/components/TierDot/TierDot';
import {
  tierGroupA11yLabel,
  tierGroupOf,
  TierGroups,
} from '@/domain/food/models/tierGroups';
import { tierSuggestionNote } from './utils/tierSuggestionNote';

/** Whole (1–2) / Processed (3) / Ultra-processed (4). The user's tap always wins. */
export function TierPicker({
  value,
  onChange,
  suggested,
  suggestedBy,
  showNumber = true,
  compact = false,
}: {
  value: Tier | null;
  onChange: (tier: Tier) => void;
  suggested?: Tier | null;
  /** Unset for your own foods. */
  suggestedBy?: SearchResult['source'];
  showNumber?: boolean;
  /** A row of small chips, for picking inside a list row. */
  compact?: boolean;
}) {
  const { colors, tierColors } = useTheme();
  const s = useStyles();
  const note = tierSuggestionNote(suggested, suggestedBy);
  return (
    <View>
      <View style={[s.tierPicker, compact && s.chips]}>
        {TierGroups.ALL.map((group) => {
          const tier = group.tiers[0];
          const selected = value !== null && tierGroupOf(value) === group;
          return (
            <Pressable
              key={group.key}
              onPress={() => onChange(tier)}
              style={[s.tierOpt, compact && s.chip, selected && s.tierOptSel]}
              hitSlop={compact ? 6 : undefined}
              accessibilityRole='button'
              accessibilityLabel={tierGroupA11yLabel(group)}
              accessibilityState={{ selected }}
            >
              <TierDot
                tier={tier}
                color={tierColors[tier]}
                showNumber={showNumber}
              />
              <Text style={[s.tierOptLabel, selected && s.tierOptLabelSel]}>
                {group.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {note ? (
        <Text
          style={[
            s.suggestNote,
            !suggested && { backgroundColor: colors.doveTint },
          ]}
        >
          {note}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    tierPicker: { flexDirection: 'row', gap: 7 },
    tierOpt: {
      flex: 1,
      borderRadius: radius.md,
      paddingVertical: 9,
      alignItems: 'center',
      gap: space.xs,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    chips: { flexWrap: 'wrap', gap: space.sm },
    chip: {
      flex: 0,
      flexDirection: 'row',
      borderRadius: radius.lg,
      paddingVertical: space.xs,
      paddingHorizontal: space.sm,
    },
    tierOptSel: {
      borderColor: colors.coral,
      backgroundColor: colors.coralTint,
    },
    tierOptLabel: typography.small,
    tierOptLabelSel: { fontFamily: font.bold, color: colors.ink },
    suggestNote: {
      ...typography.small,
      lineHeight: 16,
      backgroundColor: colors.waterTint,
      borderRadius: radius.md,
      padding: 10,
      marginTop: 9,
    },
  }),
);
