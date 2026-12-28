import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useAuth } from '../../domain/auth/AuthContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { useWizard } from '../hooks/useWizard';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

const WHAT_AN_ACCOUNT_DOES = [
  {
    icon: 'cloud-check-outline',
    text: t('welcome.account.syncedAndBackedUp'),
  },
  { icon: 'cellphone-link', text: t('welcome.account.theSameTernOn') },
  { icon: 'lock-outline', text: t('welcome.account.yoursNoAdsAnd') },
] as const;

/** Shown once: "Keep on this phone" or having an account settles it. */
export default function AccountScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const wizard = useWizard(Step.Account);
  const auth = useAuth();

  return (
    <WizardStep
      step={Step.Account}
      title={t('welcome.account.keepYourDataSafe')}
      body={t('welcome.account.youCanUseTern')}
      // These open over the wizard and leave it here, so backing out comes back to this screen.
      primary={{
        label: t('welcome.account.createAnAccount'),
        onPress: () => auth?.openSignIn({ toSignUp: true }),
      }}
      secondary={{
        label: t('welcome.account.iAlreadyHaveAn'),
        onPress: () => auth?.openSignIn(),
      }}
      // Either way out settles the question, so it isn't asked again.
      skip={{
        label: t('welcome.account.skip'),
        onPress: () => wizard.answerAccount(),
      }}
      tertiary={{
        label: t('welcome.account.keepOnThisPhone'),
        onPress: () => wizard.answerAccount(),
      }}
    >
      <View style={s.list}>
        {WHAT_AN_ACCOUNT_DOES.map(({ icon, text }) => (
          <View key={icon} style={s.row}>
            <View style={s.badge}>
              <Icon name={icon} size={18} color={colors.water} />
            </View>
            <Text style={s.text}>{text}</Text>
          </View>
        ))}
      </View>
    </WizardStep>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    // A white card, like the promises on the welcome screen.
    list: {
      gap: space.md,
      marginTop: space.xl,
      backgroundColor: colors.card,
      borderRadius: radius.lg,
      padding: space.lg,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    badge: {
      width: 34,
      height: 34,
      borderRadius: radius.md,
      backgroundColor: colors.waterTint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: { ...typography.rowTitle, flex: 1 },
  }),
);
