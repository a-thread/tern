import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { font, radius, space, weatherColors } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useReduceMotion } from '@shared/hooks/useReduceMotion';
import { ratingWord } from '@/domain/digestion/models/digestionEntry';
import { t } from '@shared/i18n/i18n';
import { BackCloud } from './components/BackCloud/BackCloud';
import { Bolt } from './components/Bolt/Bolt';
import { FrontCloud } from './components/FrontCloud/FrontCloud';
import { Rain } from './components/Rain/Rain';
import { Sky } from './components/Sky/Sky';
import { Sun } from './components/Sun/Sun';
import { SkyGrid } from './models/skyLayer';

/** The chosen rating as a sky: its weather and its word. The choices below carry it for screen readers. */
export function DigestionHero({ rating }: { rating: number | null }) {
  const s = useStyles();
  const still = useReduceMotion();
  const [width, setWidth] = useState<number>(SkyGrid.WIDTH);
  const unit = width / SkyGrid.WIDTH;
  const layer = { rating, unit, still };
  const ink =
    rating === null
      ? weatherColors.calm.ink
      : weatherColors.skies[rating - 1].ink;

  // The word rises into place each time the rating changes.
  const rise = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (still) {
      rise.setValue(1);
      return;
    }
    rise.setValue(0);
    Animated.timing(rise, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [rating, still, rise]);

  return (
    <View
      style={s.sky}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      accessibilityElementsHidden
      importantForAccessibility='no-hide-descendants'
    >
      <LinearGradient
        colors={[weatherColors.calm.top, weatherColors.calm.bottom]}
        style={StyleSheet.absoluteFill}
      />
      {/* Each sky fades in over the ones before it, so a change never dips through to the card. */}
      {weatherColors.skies.map((colors, i) => (
        <Sky
          key={colors.top}
          colors={colors}
          shown={rating !== null && i < rating}
          still={still}
        />
      ))}
      <Sun {...layer} />
      <BackCloud {...layer} />
      <Rain {...layer} />
      <Bolt {...layer} />
      <FrontCloud {...layer} />
      <Animated.Text
        style={[
          s.word,
          rating === null && s.waiting,
          {
            color: ink,
            opacity: rise,
            transform: [
              {
                translateY: rise.interpolate({
                  inputRange: [0, 1],
                  outputRange: [7, 0],
                }),
              },
            ],
          },
        ]}
      >
        {rating === null ? t('checkIn.digestion.pickOne') : ratingWord(rating)}
      </Animated.Text>
    </View>
  );
}

const useStyles = themedStyles(() =>
  StyleSheet.create({
    sky: {
      width: '100%',
      aspectRatio: SkyGrid.WIDTH / SkyGrid.HEIGHT,
      borderRadius: radius.lg,
      overflow: 'hidden',
      marginBottom: space.md,
    },
    word: {
      position: 'absolute',
      left: space.md,
      right: space.md,
      bottom: space.md,
      textAlign: 'center',
      fontFamily: font.display,
      fontSize: 22,
      lineHeight: 30,
    },
    waiting: { fontFamily: font.body, fontSize: 15 },
  }),
);
