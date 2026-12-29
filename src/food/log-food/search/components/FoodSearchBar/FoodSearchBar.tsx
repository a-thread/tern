import React, { useEffect, useRef, useState } from 'react';
import { Icon } from '@shared/components/ui';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { t } from '@shared/i18n/i18n';

/** The `busy` line sits inside the field so nothing below moves. */
export function FoodSearchBar({
  value,
  onChange,
  onScan,
  busy = false,
}: {
  value: string;
  onChange: (query: string) => void;
  onScan: () => void;
  busy?: boolean;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  return (
    <View style={s.bar}>
      <Icon name='magnify' size={17} color={colors.ink3} />
      <TextInput
        value={value}
        onChangeText={onChange}
        accessibilityLabel={t('food.foodSearchBar.searchFoods')}
        placeholder={t('food.foodSearchBar.searchFoods')}
        placeholderTextColor={colors.ink3}
        style={s.input}
        autoFocus
      />
      <Pressable
        accessibilityRole='button'
        style={s.scan}
        hitSlop={5}
        onPress={onScan}
        accessibilityLabel={t('food.foodSearchBar.scanABarcode')}
      >
        <Icon name='barcode-scan' size={17} color={colors.onAction} />
      </Pressable>
      {busy ? <ProgressLine /> : null}
    </View>
  );
}

/** An indeterminate line: a short segment sliding along the bottom edge. */
function ProgressLine() {
  const s = useStyles();
  const [width, setWidth] = useState(0);
  const sweep = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 1100,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [sweep]);
  const segment = width * 0.3;
  return (
    <View
      style={s.track}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessible
      accessibilityRole='progressbar'
      accessibilityLabel={t('food.foodSearchBar.searchingFoods')}
    >
      <Animated.View
        style={[
          s.segment,
          {
            width: segment,
            transform: [
              {
                translateX: sweep.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-segment, width],
                }),
              },
            ],
          },
        ]}
      />
    </View>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      backgroundColor: colors.track,
      borderRadius: radius.md - 1,
      paddingHorizontal: space.md,
      paddingVertical: 9,
      marginHorizontal: space.lg,
      overflow: 'hidden',
    },
    input: {
      flex: 1,
      fontFamily: font.body,
      fontSize: 14,
      color: colors.ink,
      padding: 0,
    },
    scan: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.coralFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 2 },
    segment: { height: 2, borderRadius: 1, backgroundColor: colors.coralFill },
  }),
);
