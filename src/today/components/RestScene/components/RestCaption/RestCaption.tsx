import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon, type IconName } from '@shared/components/ui/Icon';

/** A link at the end of the note, to where the thing it mentions can be changed. */
export type NoteLink = { label: string; onPress: () => void };

export function RestCaption({
  icon = 'weather-sunset',
  title,
  line,
  detail,
  note,
  noteLink,
}: {
  icon?: IconName;
  title: string;
  line: string;
  detail: string;
  note?: string;
  noteLink?: NoteLink;
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Icon name={icon} size={16} color={colors.glacier} />
        <Text style={styles.titleText}>{title}</Text>
      </View>

      <Text style={styles.lineText}>{line}</Text>
      {detail ? <Text style={styles.detailText}>{detail}</Text> : null}

      {note ? (
        <View style={styles.noteBox}>
          <Text style={styles.noteText}>{note}</Text>
          {noteLink ? (
            <>
              <Text style={styles.noteText}> · </Text>
              <Pressable
                onPress={noteLink.onPress}
                hitSlop={8}
                accessibilityRole='button'
                accessibilityLabel={noteLink.label}
              >
                <Text style={styles.linkText}>{`${noteLink.label} ›`}</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    container: {
      marginTop: space.lg,
      paddingHorizontal: space.xs,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: space.xs,
    },
    titleText: {
      fontFamily: font.display,
      fontSize: 14,
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: colors.ink3,
    },
    lineText: {
      fontFamily: font.displayMedium,
      fontSize: 18,
      color: colors.ink,
      lineHeight: 24,
      marginBottom: space.xs,
    },
    detailText: {
      fontFamily: font.body,
      fontSize: 14,
      color: colors.ink2,
      lineHeight: 20,
    },
    noteBox: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      marginTop: space.md,
      paddingTop: space.sm,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderColor: colors.border,
    },
    // A status line, not part of the day's story: the body face, not the display serif. It may
    // shrink, so a long note wraps within the row rather than running past the card.
    noteText: { ...typography.meta, color: colors.ink3, flexShrink: 1 },
    linkText: {
      ...typography.meta,
      fontFamily: font.semibold,
      color: colors.coral,
    },
  }),
);
