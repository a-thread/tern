import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space, typography } from '@shared/theme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';

/** A fish a friend brought you. It flops in with a wiggle when you first see it. */
export function FishGift({ fromName }: { fromName: string }) {
  const still = useReduceMotion();
  const flop = useRef(new Animated.Value(still ? 1 : 0)).current;

  useEffect(() => {
    if (still) return flop.setValue(1);
    Animated.spring(flop, {
      toValue: 1,
      friction: 3,
      tension: 90,
      delay: 250,
      useNativeDriver: true,
    }).start();
    // Once, when the fish is first shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={s.gift}>
      <View style={s.giftIcon}>
        <Animated.View
          style={{
            transform: [
              {
                scale: flop.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.3, 1],
                }),
              },
              {
                rotate: flop.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: ['-35deg', '18deg', '0deg'],
                }),
              },
            ],
          }}
        >
          <Icon name='fish' size={18} color={colors.sunDeep} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={typography.heading}
        >{`${fromName} brought you a fish`}</Text>
        <Text style={typography.meta}>
          Terns bring each other fish to say they care.
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  gift: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: space.md,
    marginTop: space.md,
  },
  giftIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.sunTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
