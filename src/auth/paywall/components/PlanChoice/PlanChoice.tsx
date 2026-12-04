import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import {
  planName,
  type PlanOption,
  priceLabel,
} from '@/domain/subscription/models/subscription';

/**
 * One plan to pick on the paywall: its name and price, marked when chosen. `note` is a
 * small badge beside the name, such as what the yearly plan saves; `description` is a plain
 * line under it, such as what Supporter adds.
 */
export function PlanChoice({
  option,
  chosen,
  note,
  description,
  onChoose,
}: {
  option: PlanOption;
  chosen: boolean;
  note?: string;
  description?: string;
  onChoose: () => void;
}) {
  const { typography } = useTheme();
  const s = useStyles();
  const name = planName(option);
  const price = priceLabel(option);
  return (
    <Pressable
      style={[s.row, chosen && s.chosen]}
      onPress={onChoose}
      accessibilityRole='radio'
      accessibilityState={{ checked: chosen }}
      accessibilityLabel={[name, price, note, description]
        .filter(Boolean)
        .join(', ')}
    >
      <View style={[s.dot, chosen && s.dotChosen]} />
      <View style={s.body}>
        <View style={s.name}>
          <Text style={typography.rowTitle}>{name}</Text>
          {note ? (
            <View style={s.badge}>
              <Text style={s.badgeText}>{note}</Text>
            </View>
          ) : null}
        </View>
        {description ? <Text style={s.description}>{description}</Text> : null}
      </View>
      <Text style={typography.meta}>{price}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
      borderRadius: radius.lg,
      paddingHorizontal: space.md,
      paddingVertical: 14,
      marginBottom: space.sm,
    },
    chosen: { borderColor: colors.coral },
    dot: {
      width: 16,
      height: 16,
      borderRadius: 8,
      borderWidth: 1.5,
      borderColor: colors.dove,
    },
    dotChosen: { borderColor: colors.coral, borderWidth: 5 },
    body: { flex: 1, gap: space.xs },
    description: { ...typography.small, lineHeight: 16 },
    name: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: space.sm,
    },
    // Gold, the color for goal moments: coral stays the action.
    badge: {
      backgroundColor: colors.sunTint,
      borderRadius: radius.pill,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    badgeText: {
      fontFamily: font.semibold,
      fontSize: 11,
      color: colors.sunDeep,
    },
  }),
);
