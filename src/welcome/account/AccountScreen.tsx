import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { useSettings } from '../../domain/settings/SettingsContext';
import { WizardStep } from '../components/WizardStep/WizardStep';
import { useSubscription } from '../../domain/subscription/SubscriptionContext';
import { useRootNavigation } from '../../navigation/useAppNavigation';
import { useWizard } from '../hooks/useWizard';
import { WizardStep as Step } from '../models/wizardSteps';
import { t } from '@shared/i18n/i18n';

const WHAT_PLUS_ADDS = [
  { icon: 'magnify', text: t('welcome.account.onlineFoodSearch') },
  { icon: 'target', text: t('welcome.account.targetThatLearns') },
  { icon: 'feather', text: t('welcome.account.ternariesWithFriends') },
  { icon: 'cellphone-link', text: t('welcome.account.theSameTernOn') },
] as const;

/** Tern Plus, offered once: "Keep on this phone", or making an account, settles it. */
export default function AccountScreen() {
  const { colors } = useTheme();
  const s = useStyles();
  const wizard = useWizard(Step.Account);
  const auth = useAuth();
  const { active } = useSubscription();
  const { settings } = useSettings();
  // No calorie pitch to someone who just chose not to count or see them.
  const calories =
    settings.trackFood && settings.trackCalories && settings.showCalories;
  const navigation = useRootNavigation();
  const keep = () => wizard.answerAccount();

  return (
    <WizardStep
      step={Step.Account}
      title={
        active
          ? t('welcome.account.ternPlusIsOn')
          : t('welcome.account.getMoreFromTern')
      }
      body={
        active
          ? t('welcome.account.makeAnAccountToSync')
          : t('welcome.account.trackingIsFree')
      }
      // These open over the wizard and leave it here, so backing out comes back to this screen.
      primary={
        active
          ? {
              label: t('welcome.account.createAnAccount'),
              onPress: () => auth?.openSignIn({ toSignUp: true }),
            }
          : {
              label: t('welcome.account.seeTernPlus'),
              onPress: () => navigation.navigate('Plus'),
            }
      }
      secondary={{
        label: t('welcome.account.iAlreadyHaveAn'),
        onPress: () => auth?.openSignIn(),
      }}
      // Either way out settles the question, so it isn't asked again.
      skip={{ label: t('welcome.account.skip'), onPress: keep }}
      tertiary={{
        label: t('welcome.account.keepOnThisPhone'),
        onPress: keep,
      }}
    >
      <View style={s.list}>
        {WHAT_PLUS_ADDS.filter(({ icon }) => calories || icon !== 'target').map(
          ({ icon, text }) => (
            <View key={icon} style={s.row}>
              <View style={s.badge}>
                <Icon name={icon} size={18} color={colors.water} />
              </View>
              <Text style={s.text}>{text}</Text>
            </View>
          ),
        )}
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
