import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { font, radius, space } from '../../theme';
import { themedStyles, useTheme } from '../../theme/useTheme';
import type { ColorToken } from '../../theme/palette';
import { useReduceMotion } from '../../hooks/useReduceMotion';
import type { Rect } from '../../utils/measureInWindow';
import { t } from '../../i18n/i18n';

class TipLayout {
  /** Room the card needs below its anchor before it flips above it instead. */
  static readonly CARD_ROOM = 170;
  static readonly GAP = 18;
  /** Room around the thing pointed at, inside the outline. */
  static readonly HOLE_PAD = 6;
  /** Dark enough that text peeking past the card reads as background. */
  static readonly SCRIM: ColorToken = 'tipScrim';
}

/** Holds screen-reader focus until dismissed. `rect` is null when there's nothing to point at. */
export function TipOverlay({
  rect,
  lead,
  rest,
  position,
  total,
  onGotIt,
  onSkip,
}: {
  /** From the top-left of the screen, where this full-screen modal starts. */
  rect: Rect | null;
  /** The first words, in bold. */
  lead: string;
  rest: string;
  /** 1-based, of `total`. */
  position: number;
  total: number;
  onGotIt: () => void;
  onSkip: () => void;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const still = useReduceMotion();
  // The dimming fades in once; each new tip only fades its card.
  const appear = useRef(new Animated.Value(still ? 1 : 0)).current;
  const fade = useRef(new Animated.Value(still ? 1 : 0)).current;
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { height } = size;
  const last = position === total;

  useEffect(() => {
    if (still) return;
    Animated.timing(appear, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [still, appear]);

  useEffect(() => {
    if (still) return;
    fade.setValue(0);
    Animated.timing(fade, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    }).start();
  }, [lead, still, fade]);

  const hole = rect && {
    top: rect.y - TipLayout.HOLE_PAD,
    bottom: rect.y + rect.height + TipLayout.HOLE_PAD,
    left: rect.x - TipLayout.HOLE_PAD,
    right: rect.x + rect.width + TipLayout.HOLE_PAD,
  };
  // Below what it points at when there's room, else above; with nothing to point at, a
  // little above the middle.
  function placeCard() {
    if (!rect) return { top: '38%' as const };
    if (height === 0 || rect.y + rect.height + TipLayout.CARD_ROOM < height)
      return { top: rect.y + rect.height + TipLayout.GAP };
    return { bottom: height - rect.y + TipLayout.GAP };
  }
  const cardPlace = placeCard();

  return (
    // A transparent modal, so the dimming covers the whole window, tab bar and all, and
    // Android's back button dismisses the tip.
    <Modal
      transparent
      visible
      animationType='none'
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onGotIt}
    >
      <Animated.View
        style={[StyleSheet.absoluteFill, { opacity: appear }]}
        onLayout={(e) => setSize(e.nativeEvent.layout)}
        accessibilityViewIsModal
      >
        {/* Dimmed all round, with a clear window over what the tip is about, its corners
          rounded to match the outline. */}
        <Svg
          style={StyleSheet.absoluteFill}
          width={size.width}
          height={size.height}
        >
          <Path
            d={scrimWithHole(size.width, size.height, hole, radius.md)}
            fill={colors[TipLayout.SCRIM]}
            fillRule='evenodd'
          />
        </Svg>
        {hole ? (
          <View
            pointerEvents='none'
            style={[
              s.outline,
              {
                left: hole.left,
                top: hole.top,
                width: hole.right - hole.left,
                height: hole.bottom - hole.top,
              },
            ]}
          />
        ) : null}
        <Animated.View
          style={[s.card, cardPlace, { opacity: fade }]}
          accessibilityLiveRegion='polite'
        >
          <Text style={s.text}>
            <Text style={s.lead}>{lead}</Text> {rest}
          </Text>
          <View style={s.actions}>
            {last ? (
              <Text style={s.count}>
                {t('shared.tipOverlay.of', { position, total })}
              </Text>
            ) : (
              <Pressable
                onPress={onSkip}
                hitSlop={10}
                accessibilityRole='button'
              >
                <Text style={s.count}>
                  {t('shared.tipOverlay.ofSkipTips', { position, total })}
                </Text>
              </Pressable>
            )}
            <Pressable
              onPress={onGotIt}
              hitSlop={10}
              accessibilityRole='button'
            >
              <Text style={s.gotIt}>{t('shared.tipOverlay.gotIt')}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

/** Even-odd fill, so the inner rounded rect cuts a hole. */
function scrimWithHole(
  width: number,
  height: number,
  h: { top: number; bottom: number; left: number; right: number } | null,
  r: number,
): string {
  const screen = `M0 0 H${width} V${height} H0 Z`;
  if (!h) return screen;
  return [
    screen,
    `M${h.left + r} ${h.top} H${h.right - r}`,
    `A${r} ${r} 0 0 1 ${h.right} ${h.top + r} V${h.bottom - r}`,
    `A${r} ${r} 0 0 1 ${h.right - r} ${h.bottom} H${h.left + r}`,
    `A${r} ${r} 0 0 1 ${h.left} ${h.bottom - r} V${h.top + r}`,
    `A${r} ${r} 0 0 1 ${h.left + r} ${h.top} Z`,
  ].join(' ');
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    outline: {
      position: 'absolute',
      borderRadius: radius.md,
      borderWidth: 2,
      borderColor: colors.sun,
    },
    card: {
      position: 'absolute',
      left: space.lg,
      right: space.lg,
      backgroundColor: colors.bubble,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.bubbleBorder,
      borderRadius: radius.lg,
      padding: space.md + 1,
    },
    text: {
      fontFamily: font.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.onBubble,
    },
    lead: { fontFamily: font.semibold },
    actions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: space.md,
    },
    count: { ...typography.meta, color: colors.onBubbleSoft },
    gotIt: { fontFamily: font.semibold, fontSize: 14, color: colors.sun },
  }),
);
