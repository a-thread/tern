import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { fishFromTitle, type FishFrom } from '../../utils/fishBySender';
import { t } from '@shared/i18n/i18n';

/**
 * The fish a friend brought you, stacked into one card. A card with a fish you haven't seen
 * flops in with a wiggle, and flops again when another arrives.
 */
export function FishGift({ gift, fresh }: { gift: FishFrom; fresh: boolean }) {
  const { colors, typography } = useTheme();
  const s = useStyles();
  const still = useReduceMotion();
  const animate = fresh && !still;
  const flop = useRef(new Animated.Value(animate ? 0 : 1)).current;
  const count = gift.ids.length;

  useEffect(() => {
    if (!animate) return flop.setValue(1);
    flop.setValue(0);
    const show = Animated.spring(flop, {
      toValue: 1,
      friction: 3,
      tension: 90,
      delay: 250,
      useNativeDriver: true,
    });
    show.start();
    return () => show.stop();
  }, [animate, count, flop]);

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
        <Text style={typography.heading}>{fishFromTitle(gift)}</Text>
        <Text style={typography.meta}>
          {t('journey.fishGift.ternsBringEachOther')}
        </Text>
      </View>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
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
  }),
);
