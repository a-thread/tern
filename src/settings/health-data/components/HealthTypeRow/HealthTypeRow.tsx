import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { Toggle } from '@shared/components/ui';

/** One kind of health data: its switch, what was read, and the one thing to do about it, if any. */
export function HealthTypeRow({
  title,
  sub,
  on,
  onToggle,
  action,
}: {
  title: string;
  sub: string;
  /** Leave out for a type that can't be switched on here. */
  on?: boolean;
  onToggle?: (next: boolean) => void;
  action?: { label: string; onPress: () => void };
}) {
  const s = useStyles();
  return (
    <View style={s.row}>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.sub}>{sub}</Text>
        {action ? (
          <Pressable
            onPress={action.onPress}
            hitSlop={8}
            accessibilityRole='button'
            style={s.action}
          >
            <Text style={s.actionText}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
      {on !== undefined && onToggle ? (
        <Toggle on={on} onPress={() => onToggle(!on)} label={title} />
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 13,
      paddingVertical: 12,
      gap: 11,
    },
    title: typography.rowTitle,
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
    action: { alignSelf: 'flex-start', marginTop: 6 },
    actionText: { ...typography.caption, color: colors.coral },
  }),
);
