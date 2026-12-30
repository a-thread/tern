import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { font, space, radius } from '@shared/theme';
import { t } from '@shared/i18n/i18n';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Card } from '@shared/components/ui';
import { Faded } from '../Faded/Faded';

export function TrendCard({
  title,
  onPress,
  loading = false,
  children,
}: {
  title?: string;
  onPress?: () => void;
  /** Fades what's there and turns a spinner beside the title. */
  loading?: boolean;
  children: React.ReactNode;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const card = (
    <Card style={{ marginBottom: space.md }}>
      {title ? (
        <View style={s.titleRow}>
          <Text style={s.title}>{title}</Text>
          {loading ? (
            <ActivityIndicator
              size='small'
              color={colors.ink3}
              style={s.spinner}
              accessibilityLabel={t('trends.loading')}
            />
          ) : null}
        </View>
      ) : null}
      <Faded on={loading}>{children}</Faded>
    </Card>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole='button'>
      {card}
    </Pressable>
  ) : (
    card
  );
}

export function TrendFigure({ value, sub }: { value: string; sub: string }) {
  const s = useStyles();
  return (
    <View style={{ flexShrink: 1 }}>
      <Text style={s.value}>{value}</Text>
      <Text style={s.sub}>{sub}</Text>
    </View>
  );
}

export function TrendHeader({
  title,
  value,
  sub,
  delta,
}: {
  title: string;
  value: string;
  sub: string;
  delta?: { text: string; bg: string; color: string } | null;
}) {
  const s = useStyles();
  return (
    <View style={s.top}>
      <View style={{ flexShrink: 1 }}>
        <Text style={s.title}>{title}</Text>
        <TrendFigure value={value} sub={sub} />
      </View>
      {delta ? (
        <View style={[s.delta, { backgroundColor: delta.bg }]}>
          <Text style={[s.deltaText, { color: delta.color }]}>
            {delta.text}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    delta: {
      borderRadius: radius.sm,
      paddingHorizontal: space.sm,
      paddingVertical: 2,
    },
    deltaText: { fontFamily: font.semibold, fontSize: 11 },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between' },
    // Out of the row's flow, so it can't make the card taller.
    spinner: { position: 'absolute', right: 0, top: 0 },
    title: typography.label,
    value: typography.stat,
    sub: typography.small,
  }),
);
