import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { TernLogo } from '@shared/components/TernLogo/TernLogo';
import TernMark from '@shared/components/TernMark/TernMark';
import { useAuth } from '../../domain/auth/AuthContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { useWizard } from '../hooks/useWizard';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

/** Tern's promises, each in the colour of what it's about (docs/design.md). */
const PROMISES = [
  {
    key: 'waypoints',
    // The tern mark, as on the waypoints chip.
    icon: (color: string) => <TernMark size={24} color={color} />,
    color: 'violet',
    tint: 'violetTint',
    text: t('welcome.intro.waypointsForLoggingMoving'),
  },
  {
    key: 'rest',
    icon: (color: string) => (
      <Icon name='weather-night' size={18} color={color} />
    ),
    color: 'driftwood',
    tint: 'driftwoodTint',
    text: t('welcome.intro.restDaysKeepYour'),
  },
  {
    key: 'no-guilt',
    icon: (color: string) => (
      <Icon name='heart-outline' size={18} color={color} />
    ),
    color: 'aurora',
    tint: 'auroraTint',
    text: t('welcome.intro.targetsAreGuidesNothing'),
  },
] as const;

/** The first screen: what Tern promises, and the ways out (skip, or sign in to an account). */
export default function IntroScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const wizard = useWizard(Step.Intro);
  const auth = useAuth();

  return (
    <WizardStep
      step={Step.Intro}
      center
      hero={
        // The app icon's artwork, pre-cropped (as on the sign-in screens) so the 2000px
        // adaptive icon isn't decoded just to be shown small.
        <TernLogo style={s.mark} />
      }
      title={t('welcome.intro.progressAnswersToYour')}
      body={t('welcome.intro.aMinuteOfSetup')}
      primary={{ label: t('welcome.intro.getStarted'), onPress: wizard.next }}
      skip={{
        label: t('welcome.intro.skipSetup'),
        onPress: () => wizard.finish(),
      }}
      // Signing in loads the account's own settings, which have already been set up. Either
      // way the account question has been answered, so it isn't asked again later on.
      secondary={
        auth
          ? {
              label: t('welcome.intro.iAlreadyHaveAn'),
              onPress: () => wizard.answerAccount(() => auth.openSignIn()),
            }
          : undefined
      }
    >
      <View style={s.promises}>
        {PROMISES.map((p) => (
          <View key={p.key} style={s.promise}>
            <View style={[s.badge, { backgroundColor: colors[p.tint] }]}>
              {p.icon(colors[p.color])}
            </View>
            <Text style={s.promiseText}>{p.text}</Text>
          </View>
        ))}
      </View>
    </WizardStep>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    mark: {
      alignSelf: 'center',
      width: 240,
      height: 142,
      marginBottom: space.lg,
    },
    promises: {
      gap: space.md,
      marginTop: space.xl,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.lg,
    },
    promise: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    badge: {
      width: 34,
      height: 34,
      borderRadius: radius.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    promiseText: { ...typography.rowTitle, flex: 1, lineHeight: 19 },
  }),
);
