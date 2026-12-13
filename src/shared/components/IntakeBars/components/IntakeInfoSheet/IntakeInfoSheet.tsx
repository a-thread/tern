import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BottomSheet } from '@shared/components/ui';
import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import {
  type FiberInfo,
  IntakeInfoKind,
  type MacroSplit,
  intakeInfoCopy,
} from './models/intakeInfoCopy';
import { t } from '@shared/i18n/i18n';

/** A short explainer for the calories and macros slides, as a sheet that slides up from the bottom. */
export function IntakeInfoSheet({
  kind,
  visible,
  onClose,
  onAction,
  proteinAsMinimum,
  split = null,
  fiber = null,
}: {
  kind: IntakeInfoKind;
  /** Protein set as a minimum to reach (Settings), which the macros copy explains. */
  proteinAsMinimum: boolean;
  /** The macro split, which the card no longer shows. */
  split?: MacroSplit | null;
  /** Fiber's minimum and its source, while fiber is shown. */
  fiber?: FiberInfo | null;
  visible: boolean;
  onClose: () => void;
  /** Runs the sheet's action link, when its copy has one. */
  onAction?: () => void;
}) {
  const s = useStyles();
  const copy = intakeInfoCopy(kind, { proteinAsMinimum, split, fiber });
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View>
        <View style={s.top}>
          <Text style={s.title}>{copy.title}</Text>
          <Pressable
            accessibilityRole='button'
            onPress={onClose}
            hitSlop={10}
            accessibilityLabel={t('shared.intakeInfoSheet.close')}
          >
            <Text style={s.close}>×</Text>
          </Pressable>
        </View>
        <Text style={s.lead}>{copy.lead}</Text>
        {copy.points.map((p) => (
          <Text key={p} style={s.point}>
            {p}
          </Text>
        ))}
        {copy.action && onAction ? (
          <Pressable onPress={onAction} hitSlop={8} accessibilityRole='button'>
            <Text style={s.action}>{copy.action}</Text>
          </Pressable>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: space.lg,
    },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: space.sm,
    },
    title: typography.heading,
    close: { fontFamily: font.body, fontSize: 24, color: colors.ink3 },
    lead: {
      fontFamily: font.medium,
      fontSize: 13,
      lineHeight: 19,
      color: colors.ink,
      marginBottom: space.xs,
    },
    point: {
      fontFamily: font.body,
      fontSize: 12.5,
      lineHeight: 18,
      color: colors.ink2,
      marginTop: space.sm,
    },
    action: {
      fontFamily: font.semibold,
      fontSize: 13,
      color: colors.coral,
      marginTop: space.lg,
    },
  }),
);
