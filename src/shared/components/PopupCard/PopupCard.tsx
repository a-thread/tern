import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font } from '../../theme';
import { lightColors } from '../../theme/palette';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { t } from '../../i18n/i18n';

export class PopupCardSize {
  /** The card's width; the confetti and route are laid out against it. */
  static readonly CARD_WIDTH = 280;
  /** The card's padding on each side. */
  static readonly CARD_PADDING = 20;
  /** The width inside the padding, for anything that should run from edge to edge (a photo). */
  static readonly CARD_INNER_WIDTH =
    PopupCardSize.CARD_WIDTH - PopupCardSize.CARD_PADDING * 2;
}

/** `overlay` (confetti) draws outside the card's rounded edge. */
export function PopupCard({
  colors,
  children,
  overlay,
  journeyLink = true,
}: {
  colors: readonly [string, string, string];
  children: React.ReactNode;
  overlay?: React.ReactNode;
  journeyLink?: boolean;
}) {
  const navigation = useRootNavigation();
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  const close = () => navigation.goBack();
  // `navigate` would push a second set of tabs and leave the card mounted under it.
  const toJourney = () => navigation.popTo('Tabs', { screen: 'Journey' });

  return (
    <Pressable style={s.overlay} onPress={close} accessible={false}>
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
    backgroundColor: 'rgba(20,15,10,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: PopupCardSize.CARD_WIDTH,
    borderRadius: 20,
    paddingHorizontal: PopupCardSize.CARD_PADDING,
    paddingTop: 22,
    paddingBottom: 18,
    alignItems: 'center',
  },
  close: { position: 'absolute', top: 10, right: 12, padding: 4, zIndex: 1 },
  closeText: { color: 'rgba(255,255,255,0.75)', fontSize: 14 },
  link: {
    fontFamily: font.semibold,
    fontSize: 13,
    color: lightColors.sunLight,
    marginTop: 16,
  },
});

export const popup = StyleSheet.create({
  label: {
    fontFamily: font.body,
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
  },
  big: {
    fontFamily: font.displayMedium,
    fontSize: 30,
    color: '#FBFAF7',
    textAlign: 'center',
    marginTop: 4,
  },
  title: {
    fontFamily: font.displayMedium,
    fontSize: 21,
    color: '#FBFAF7',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 2,
  },
  section: { alignSelf: 'stretch', marginTop: 16 },
  sectionTitle: {
    fontFamily: font.body,
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 6,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  lineText: {
    fontFamily: font.body,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.88)',
  },
  gold: { fontFamily: font.semibold, color: lightColors.sunLight },
  soft: {
    fontFamily: font.body,
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.75)',
  },
});
