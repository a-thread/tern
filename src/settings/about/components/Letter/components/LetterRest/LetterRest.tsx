import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { font, space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { useToast } from '@shared/state/ToastContext';
import { AboutLinks } from '@/settings/about/models/aboutLinks';
import { LetterLink } from '../LetterLink/LetterLink';

/** The letter after its first paragraph: the rest, the sign-off, and its two links. */
export function LetterRest() {
  const s = useStyles();
  const toast = useToast();

  const open = (url: string, what: string) =>
    Linking.openURL(url).catch((e) => {
      console.warn(`Could not open ${what}`, e);
      toast.show(`Couldn't open ${what}.`);
    });

  return (
    <>
      <Text style={s.para}>
        With feedback from my partner, I added safeguards for other traps around
        tracking, food and movement, more ways to keep notes, and ternaries, so
        we could send each other recipes and little fish.
      </Text>
      <Text style={s.para}>
        My hope is that Tern itself stays free, with Tern Plus covering the
        account and syncing, so people like us can keep flying toward our goals,
        and past them.
      </Text>
      <Text style={s.para}>
        If you’re a fellow programmer (or just curious) feel free to check out
        the source code on Github. And if Tern speaks to you, I’d love to hear
        from you!
      </Text>
      <Text style={s.para}>
        I hope you get some joy out of a project that has brought me quite a bit
        of it.
      </Text>
      <Text style={s.signOff}>– Aiden</Text>

      <View style={s.links}>
        <LetterLink
          icon='github'
          label='Source code on GitHub'
          onPress={() => open(AboutLinks.SOURCE_CODE, 'GitHub')}
        />
        <LetterLink
          icon='email-outline'
          label='Email Aiden'
          onPress={() => open(AboutLinks.EMAIL, 'your mail app')}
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
