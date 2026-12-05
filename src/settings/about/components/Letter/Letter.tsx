import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { Card } from '@shared/components/ui';
import { FadeIn } from '@shared/components/FadeIn/FadeIn';
import { LetterRest } from './components/LetterRest/LetterRest';
import { t } from '@shared/i18n/i18n';

/** Folded to its first paragraph so Support Tern stays in reach; it doesn't fold again. */
export function Letter() {
  const s = useStyles();
  const [whole, setWhole] = useState(false);

  return (
    <Card>
      <Text style={s.first}>{t('settings.letter.iMadeTernFor')}</Text>
      {whole ? (
        // Fades in, or appears at once with Reduce Motion on.
        <FadeIn>
          <LetterRest />
        </FadeIn>
      ) : (
        <Pressable
          style={s.more}
          onPress={() => setWhole(true)}
          hitSlop={8}
          accessibilityRole='button'
        >
          <Text style={s.moreText}>
            {t('settings.letter.readTheWholeLetter')}
          </Text>
        </Pressable>
      )}
    </Card>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    first: { ...typography.meta, lineHeight: 19 },
    more: { alignSelf: 'flex-start', marginTop: space.sm },
    moreText: {
      ...typography.meta,
      fontFamily: font.semibold,
      color: colors.water,
    },
  }),
);
