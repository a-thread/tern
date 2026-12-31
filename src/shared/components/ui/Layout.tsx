import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { font, radius, space } from '../../theme';
import { themedStyles, useTheme } from '../../theme/useTheme';
import { Chevron } from './Chevron';
import { WordsButton } from './WordsButton';

/** A section heading. `accessory` sits right after the text, e.g. an info button. */
export function GroupLabel({
  children,
  accessory,
}: {
  children: string;
  accessory?: React.ReactNode;
}) {
  const s = useStyles();
  return (
    <View style={s.groupLabelRow}>
      <Text style={s.groupLabel} accessibilityRole='header'>
        {children}
      </Text>
      {accessory}
    </View>
  );
}

/** A quiet note under a group. Text, which may hold a link (a nested pressable `Text`). */
export function FootNote({ children }: { children: React.ReactNode }) {
  const s = useStyles();
  return (
    // push-out: iOS rewraps so the last line isn't one orphaned word.
    <Text style={s.footNote} lineBreakStrategyIOS='push-out'>
      {children}
    </Text>
  );
}

export function Group({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const s = useStyles();
  const items = React.Children.toArray(children);
  return (
    <View style={[s.group, style]}>
      {items.map((child, i) => (
        // The child's own key (toArray keeps it), so a row that moves keeps its view.
        <View
          key={
            React.isValidElement(child) && child.key !== null ? child.key : i
          }
        >
          {i > 0 ? <View style={s.divider} /> : null}
          {child}
        </View>
      ))}
    </View>
  );
}

/** The hairline between rows of a Group, for rows that live inside one feature component. */
export function Divider() {
  const s = useStyles();
  return <View style={s.divider} />;
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  const s = useStyles();
  return <View style={[s.card, style]}>{children}</View>;
}

type RowProps = {
  title: string;
  sub?: string;
  /** Cap the sub line (it ellipsizes); unset lets it wrap. */
  subLines?: number;
  /** The sub line is the row's call to action ("Learn about Tern Plus"), so it reads as a link. */
  subLink?: boolean;
  icon?: React.ReactNode;
  value?: string;
  right?: React.ReactNode;
  chevron?: boolean;
  onPress?: () => void;
  /** For a pressable row whose text alone doesn't say everything it holds. */
  accessibilityLabel?: string;
  /** `right` is a button itself, which a screen reader can't reach inside a row that is one. */
  rightControl?: boolean;
};

export function Row({
  title,
  sub,
  subLines,
  subLink,
  icon,
  value,
  right,
  chevron,
  onPress,
  accessibilityLabel,
  rightControl,
}: RowProps) {
  const { colors } = useTheme();
  const s = useStyles();
  // Then only the words are the screen reader's button, leaving `right` beside it.
  const split = !!onPress && !!rightControl;
  const words = (
    <>
      <Text style={s.rowTitle}>{title}</Text>
      {sub ? (
        <Text
          style={[s.rowSub, subLink && s.rowSubLink]}
          numberOfLines={subLines}
          lineBreakStrategyIOS='push-out'
        >
          {sub}
        </Text>
      ) : null}
    </>
  );
  const body = (
    <View style={s.row}>
      {icon ? <View style={s.iconSlot}>{icon}</View> : null}
      {split ? (
        <WordsButton
          onPress={onPress}
          accessibilityLabel={accessibilityLabel}
        >
          {words}
        </WordsButton>
      ) : (
        <View style={{ flex: 1 }}>{words}</View>
      )}
      {value ? <Text style={s.rowValue}>{value}</Text> : null}
      {right}
      {chevron ? <Chevron /> : null}
    </View>
  );
  return onPress ? (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.doveTint }}
      accessible={!split}
      // Or TalkBack still stops on the row, with nothing to call it.
      focusable={!split}
      accessibilityRole={split ? undefined : 'button'}
      accessibilityLabel={split ? undefined : accessibilityLabel}
    >
      {body}
    </Pressable>
  ) : (
    body
  );
}

export function IconBadge({
  bg,
  size = 28,
  children,
}: {
  bg: string;
  /** Side of the square; the corners scale down for the small tiles beside a row's text. */
  size?: number;
  children: React.ReactNode;
}) {
  const s = useStyles();
  return (
    <View
      style={[
        s.iconBadge,
        {
          backgroundColor: bg,
          width: size,
          height: size,
          borderRadius: size < 24 ? 6 : radius.sm,
        },
      ]}
    >
      {children}
    </View>
  );
}

export function Chip({
  children,
  bg,
  color,
}: {
  children: React.ReactNode;
  bg?: string;
  color?: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={[s.chip, { backgroundColor: bg ?? colors.coralTint }]}>
      {typeof children === 'string' ? (
        <Text style={[s.chipText, { color: color ?? colors.coral }]}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    groupLabel: {
      fontFamily: font.semibold,
      fontSize: 11,
      letterSpacing: 0.4,
      textTransform: 'uppercase',
      color: colors.ink2,
    },
    groupLabelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginLeft: space.xs + 2,
      marginTop: space.lg,
      marginBottom: 7,
    },
    footNote: {
      ...typography.tick,
      lineHeight: 17,
      paddingHorizontal: space.sm,
      paddingTop: space.sm,
    },
    group: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginLeft: space.md + 1,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: space.md,
      gap: 11,
    },
    iconSlot: {},
    rowTitle: typography.rowTitle,
    rowSub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
    rowSubLink: { fontFamily: font.semibold, color: colors.water },
    rowValue: { fontFamily: font.body, fontSize: 13.5, color: colors.ink2 },
    iconBadge: {
      width: 28,
      height: 28,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      borderRadius: radius.pill,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    chipText: { fontFamily: font.semibold, fontSize: 12 },
  }),
);
