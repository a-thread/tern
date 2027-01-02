import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { font, radius } from '../../theme';
import { themedStyles } from '../../theme/useTheme';
import { useReduceMotion } from '../../hooks/useReduceMotion';

class Segments {
  /** The track's padding, which is also the gap between options. */
  static readonly GAP = 3;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label = (option) => option,
  style,
}: {
  options: readonly T[];
  /** Null while nothing has been picked. */
  value: T | null;
  onChange: (option: T) => void;
  /** The text shown for an option; defaults to the option itself. */
  label?: (option: T) => string;
  style?: StyleProp<ViewStyle>;
}) {
  const s = useStyles();
  const still = useReduceMotion();
  const [width, setWidth] = useState(0);
  const index = value === null ? -1 : options.indexOf(value);
  const itemWidth =
    width > 0
      ? (width - Segments.GAP * (options.length + 1)) / options.length
      : 0;
  const to = Math.max(index, 0) * (itemWidth + Segments.GAP);
  const x = useRef(new Animated.Value(0)).current;
  // Where the thumb was last put for a measured control: it only slides from a real place.
  const placed = useRef(false);

  useEffect(() => {
    if (itemWidth <= 0 || index < 0) {
      placed.current = false;
      return;
    }
    if (still || !placed.current) {
      placed.current = true;
      x.setValue(to);
      return;
    }
    const slide = Animated.spring(x, {
      toValue: to,
      speed: 18,
      bounciness: 7,
      useNativeDriver: true,
    });
    slide.start();
    return () => slide.stop();
  }, [to, itemWidth, index, still, x]);

  const sliding = itemWidth > 0 && index >= 0;
  return (
    <View
      style={[s.seg, style]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {/* Always mounted with its color, only faded in: Android squares the corners of a
          background that first appears on a view that's already shown. */}
      <Animated.View
        pointerEvents='none'
        style={[
          s.thumb,
          s.itemOn,
          {
            width: Math.max(itemWidth, 0),
            opacity: sliding ? 1 : 0,
            transform: [{ translateX: x }],
          },
        ]}
      />
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            style={[s.item, selected && !sliding && s.itemOn]}
            accessibilityRole='button'
            accessibilityState={{ selected }}
          >
            <Text style={[s.text, selected && s.textOn]}>{label(option)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    seg: {
      flexDirection: 'row',
      backgroundColor: colors.track,
      borderRadius: 10,
      padding: Segments.GAP,
      gap: Segments.GAP,
    },
    thumb: {
      position: 'absolute',
      top: Segments.GAP,
      bottom: Segments.GAP,
      left: Segments.GAP,
      borderRadius: radius.sm,
    },
    item: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 6,
      borderRadius: radius.sm,
    },
    itemOn: { backgroundColor: colors.segment },
    text: typography.meta,
    textOn: { fontFamily: font.semibold, color: colors.ink },
  }),
);
