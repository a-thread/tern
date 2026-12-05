import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useToast } from '@shared/state/ToastContext';
import { AboutLinks } from '@/settings/about/models/aboutLinks';
import { LetterLink } from '../LetterLink/LetterLink';
import { t } from '@shared/i18n/i18n';

/** The letter after its first paragraph: the rest, the sign-off, and its two links. */
export function LetterRest() {
  const s = useStyles();
  const toast = useToast();

  const open = (url: string, what: string) =>
    Linking.openURL(url).catch((e) => {
      console.warn(`Could not open ${what}`, e);
      toast.show(t('settings.letterRest.couldntOpen', { what }));
    });

  return (
    <>
      <Text style={s.para}>{t('settings.letterRest.withFeedbackFromMy')}</Text>
      <Text style={s.para}>{t('settings.letterRest.myHopeIsThat')}</Text>
      <Text style={s.para}>{t('settings.letterRest.ifYoureAFellow')}</Text>
      <Text style={s.para}>{t('settings.letterRest.iHopeYouGet')}</Text>
      <Text style={s.signOff}>– Aiden</Text>

      <View style={s.links}>
        <LetterLink
          icon='github'
          label={t('settings.letterRest.sourceCodeOnGithub')}
          onPress={() => open(AboutLinks.SOURCE_CODE, 'GitHub')}
        />
        <LetterLink
          icon='email-outline'
          label={t('settings.letterRest.emailAiden')}
          onPress={() =>
            open(AboutLinks.EMAIL, t('settings.letterRest.yourMailApp'))
          }
        />
      </View>
    </>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    para: { ...typography.meta, lineHeight: 19, marginTop: space.sm },
    signOff: {
      ...typography.heading,
      fontFamily: font.display,
      marginTop: space.md,
    },
    links: { marginTop: space.md },
  }),
);
