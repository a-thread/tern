import React, { useEffect, useRef } from 'react';
import {
  Animated,
  type HostInstance,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { t } from '@shared/i18n/i18n';
import { initialOf } from '@shared/utils/initialOf';

/** A friend to bring a fish to. Their initial hops each time `catches` goes up, as a fish lands. */
export function FriendTile({
  name,
  off,
  disabled,
  catches,
  brought,
  badgeRef,
  onPress,
}: {
  name: string;
  /** No fish left today. */
  off: boolean;
  disabled: boolean;
  catches: number;
  /** Fish you've brought them today, landed. */
  brought: number;
  badgeRef: (node: HostInstance | null) => void;
  onPress: () => void;
}) {
  const { colors, typography } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const hop = useRef(new Animated.Value(1)).current;
  const seen = useRef(catches);

  useEffect(() => {
    if (catches <= seen.current) return;
    seen.current = catches;
    if (still) return;
    hop.setValue(0);
    Animated.spring(hop, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [catches, still, hop]);

  return (
    <Pressable
      style={[s.friend, off && s.off]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole='button'
      accessibilityLabel={t('journey.friendTile.bringAFish', { name })}
      accessibilityHint={broughtHint(brought)}
    >
      <Animated.View
        ref={badgeRef}
        collapsable={false}
        style={[
          s.initial,
          {
            transform: [
              {
                translateY: hop.interpolate({
                  inputRange: [0, 0.4, 1],
                  outputRange: [0, -8, 0],
                }),
              },
              {
                scale: hop.interpolate({
                  inputRange: [0, 0.4, 1],
                  outputRange: [1, 1.3, 1],
                }),
              },
            ],
          },
        ]}
      >
        <Text style={s.initialText}>{initialOf(name)}</Text>
      </Animated.View>
      <Text style={typography.rowTitle} numberOfLines={1}>
        {name}
      </Text>
      {brought ? (
        <View style={s.brought}>
          <Icon name='fish' size={11} color={colors.sunDeep} />
          <Text style={s.broughtText}>
            {brought > 1 ? `×${brought}` : t('journey.friendTile.brought')}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

function broughtHint(n: number) {
  if (!n) return undefined;
  if (n === 1) return t('journey.friendTile.youBroughtThemA');
  return t('journey.friendTile.youBroughtThemFish', { n });
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    friend: {
      width: '31%',
      minHeight: 72,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      alignItems: 'center',
      justifyContent: 'center',
      gap: space.xs,
      padding: space.sm,
    },
    off: { opacity: 0.5 },
    initial: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.violetTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    initialText: { ...typography.label, color: colors.violet },
    brought: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    broughtText: { ...typography.small, color: colors.sunDeep },
  }),
);
