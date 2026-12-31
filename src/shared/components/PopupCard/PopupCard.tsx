import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, space } from '../../theme';
import { lightColors } from '../../theme/palette';
import { lightTheme } from '../../theme/themes';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '../../i18n/i18n';
import { useReduceMotion } from '../../hooks/useReduceMotion';

export class PopupCardSize {
  /** The card's width; the confetti and route are laid out against it. */
  static readonly CARD_WIDTH = 280;
  /** The card's padding on each side. */
  static readonly CARD_PADDING = 20;
  /** The width inside the padding, for anything that should run from edge to edge (a photo). */
  static readonly CARD_INNER_WIDTH =
    PopupCardSize.CARD_WIDTH - PopupCardSize.CARD_PADDING * 2;
}

/** `sky` draws behind the card, over the scrim; `overlay` (confetti) in front, past its edges. */
export function PopupCard({
  colors,
  children,
  sky,
  overlay,
  journeyLink = true,
}: {
  colors: readonly [string, string, string];
  children: React.ReactNode;
  sky?: React.ReactNode;
  overlay?: React.ReactNode;
  journeyLink?: boolean;
}) {
  const navigation = useRootNavigation();
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const still = useReduceMotion();

  useEffect(() => {
    if (still) scale.setValue(1);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      ...(still
        ? []
        : [
            Animated.spring(scale, {
              toValue: 1,
              friction: 7,
              tension: 80,
              useNativeDriver: true,
            }),
          ]),
    ]).start();
  }, [opacity, scale, still]);

  const close = () => navigation.goBack();
  // `navigate` would push a second set of tabs and leave the card mounted under it.
  const toJourney = () => navigation.popTo('Tabs', { screen: 'Journey' });

  return (
    <Pressable style={s.overlay} onPress={close} accessible={false}>
      {sky}
      <Pressable onPress={() => {}} accessible={false}>
        <Animated.View style={{ opacity, transform: [{ scale }] }}>
          <LinearGradient colors={colors} style={s.card}>
            <Pressable
              accessibilityRole='button'
              style={s.close}
              onPress={close}
              hitSlop={10}
              accessibilityLabel={t('shared.popupCard.close')}
            >
              <Text style={s.closeText}>✕</Text>
            </Pressable>
            {children}
            {journeyLink ? (
              <Pressable
                onPress={toJourney}
                hitSlop={8}
                accessibilityRole='link'
              >
                <Text style={s.link}>
                  {t('shared.popupCard.seeYourJourney')}
                </Text>
              </Pressable>
            ) : null}
          </LinearGradient>
          {overlay ? (
            <View style={StyleSheet.absoluteFill} pointerEvents='none'>
              {overlay}
            </View>
          ) : null}
        </Animated.View>
      </Pressable>
    </Pressable>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: lightColors.popupScrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: PopupCardSize.CARD_WIDTH,
    borderRadius: 20,
    paddingHorizontal: PopupCardSize.CARD_PADDING,
    paddingTop: space.xl,
    paddingBottom: 18,
    alignItems: 'center',
  },
  close: {
    position: 'absolute',
    top: 10,
    right: 12,
    padding: space.xs,
    zIndex: 1,
  },
  closeText: { color: lightColors.onPopupSoft, fontSize: 14 },
  link: {
    fontFamily: font.semibold,
    fontSize: 13,
    color: lightColors.sunLight,
    marginTop: space.lg,
  },
});

export const popup = StyleSheet.create({
  label: {
    fontFamily: font.body,
    fontSize: 12,
    color: lightColors.onPopupSoft,
    textAlign: 'center',
  },
  big: {
    fontFamily: font.displayMedium,
    fontSize: 30,
    color: lightColors.onDark,
    textAlign: 'center',
    marginTop: space.xs,
  },
  title: {
    fontFamily: font.displayMedium,
    fontSize: 21,
    color: lightColors.onDark,
    textAlign: 'center',
    marginTop: space.sm,
    marginBottom: 2,
  },
  section: { alignSelf: 'stretch', marginTop: space.lg },
  sectionTitle: {
    ...lightTheme.typography.small,
    color: lightColors.onPopupSoft,
    marginBottom: 6,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  lineText: {
    ...lightTheme.typography.meta,
    color: lightColors.onPopup,
  },
  gold: { fontFamily: font.semibold, color: lightColors.sunLight },
  soft: {
    ...lightTheme.typography.caption,
    color: lightColors.onPopupSoft,
  },
});
