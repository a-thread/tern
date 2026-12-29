import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { storeName } from '@shared/utils/storeApp';
import { useSubscription } from '../../domain/subscription/SubscriptionContext';
import {
  hasTrial,
  Plan,
  type PlanOption,
  savingsLabel,
  Tier,
  trialLabel,
  yearlySavings,
} from '../../domain/subscription/models/subscription';
import {
  TrialReminder,
  trialGetsReminder,
} from '../../domain/settings/models/trialReminder';
import { BannerVariant, AuthBanner } from '../components/AuthBanner/AuthBanner';
import { BulletList } from '../components/BulletList/BulletList';
import { AuthLayout } from '../components/AuthLayout/AuthLayout';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { LinkColumn } from '../components/LinkColumn/LinkColumn';
import { SubmitButton } from '../components/SubmitButton/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import { LegalLinks } from '@shared/components/LegalLinks/LegalLinks';
import { PlanChoice } from './components/PlanChoice/PlanChoice';
import { t } from '@shared/i18n/i18n';

class PaywallCopy {
  static readonly STORE = storeName();
  /** What Supporter adds, said plainly under its name. */
  static readonly SUPPORTER_THANKS = t('auth.paywall.everythingInPlusWith');
  static readonly CALORIE_TARGET = t('auth.paywall.calorieTargetThatLearns');
  static readonly WHAT_PLUS_ADDS = [
    t('auth.paywall.onlineFoodSearch'),
    PaywallCopy.CALORIE_TARGET,
    t('auth.paywall.ternariesWithFriends'),
    t('auth.paywall.yourLogOnEvery'),
    t('auth.paywall.ternKeptGoingWith'),
  ];
  static readonly FOUNDING_NOTE = t('auth.paywall.foundingPriceKeptWhile');
}

/**
 * Tern Plus. Leaving here changes nothing. Once Plus is on (bought or restored) whoever
 * showed it moves on.
 */
export default function PaywallScreen({
  onBack,
  onSignIn,
  calorieTarget = false,
}: {
  onBack: () => void;
  /** Given where someone signed out may already have an account. */
  onSignIn?: () => void;
  /** Only where settings show they count calories: the sign-up screens can't read them. */
  calorieTarget?: boolean;
}) {
  const s = useStyles();
  const { ready, plans, refreshPlans, purchase, restore } = useSubscription();
  const [picked, setPicked] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const { busy, error, run } = useSubmit(
    t('auth.paywall.couldntReachPleaseTry', { store: PaywallCopy.STORE }),
  );

  useEffect(() => {
    refreshPlans();
  }, [refreshPlans]);

  // The first plan (yearly when there is one) starts out chosen. Worked out while rendering,
  // so the plans are never drawn with none chosen.
  const chosen = plans.find((p) => p.id === picked) ?? plans[0];

  const buy = async () => {
    if (!chosen) return;
    setInfo(null);
    // Backing out of the store's sheet just leaves the paywall where it was.
    await run(async () => {
      await purchase(chosen.id);
    });
  };

  const restorePurchase = async () => {
    setInfo(null);
    let found = true;
    const ok = await run(async () => {
      found = await restore();
    });
    if (ok && !found) {
      setInfo(
        t('auth.paywall.noTernPlusPurchase', { store: PaywallCopy.STORE }),
      );
    }
  };

  const unavailable = ready && !plans.length;
  const trial = chosen?.trial;
  const reminded = trial && trialGetsReminder(trial);
  const adds = PaywallCopy.WHAT_PLUS_ADDS.filter(
    (text) => calorieTarget || text !== PaywallCopy.CALORIE_TARGET,
  );
  const describe = (option: PlanOption) =>
    [
      hasTrial(option) && trialLabel(option),
      option.tier === Tier.Supporter && PaywallCopy.SUPPORTER_THANKS,
    ]
      .filter(Boolean)
      .join('. ') || undefined;
  // Plus yearly carries the founding price while it's on sale, else what it saves.
  // Supporter gets no badge: nothing on the paywall leans towards it.
  const noteFor = (option: PlanOption) => {
    if (option.tier !== Tier.Plus || option.plan !== Plan.Annual)
      return undefined;
    if (option.founding) return PaywallCopy.FOUNDING_NOTE;
    const savings = yearlySavings(plans);
    if (savings) return savingsLabel(savings);
  };

  return (
    <AuthLayout
      showMark
      title={t('auth.paywall.ternPlus')}
      subtitle={t('auth.paywall.trackingStaysFree')}
      onBack={onBack}
    >
      <AuthBanner variant={BannerVariant.Error} message={error || null} />
      <AuthBanner
        variant={BannerVariant.Info}
        message={unavailable ? t('auth.paywall.ternPlusCantBe') : info}
      />

      <BulletList items={adds.map((text) => ({ text }))} />

      {plans.map((option) => (
        <PlanChoice
          key={option.id}
          option={option}
          chosen={option.id === chosen?.id}
          note={noteFor(option)}
          description={describe(option)}
          onChoose={() => setPicked(option.id)}
        />
      ))}

      <SubmitButton
        label={
          trial ? t('auth.paywall.startFreeTrial') : t('auth.paywall.continue')
        }
        busyLabel={t('auth.paywall.waitingForTheStore')}
        busy={busy}
        disabled={!chosen}
        onPress={buy}
      />
      <Text style={s.fine}>
        {t('auth.paywall.paidThroughRenewsUntil', { store: PaywallCopy.STORE })}
      </Text>
      {reminded && (
        <Text style={s.fine}>
          {t('auth.paywall.reminderBeforeTrialEnds', {
            count: TrialReminder.DAYS_BEFORE,
          })}
        </Text>
      )}
      <LegalLinks />

      {onSignIn && (
        <Text style={s.fine}>{t('auth.paywall.alreadySubscribed')}</Text>
      )}
      <LinkColumn>
        {onSignIn && (
          <LinkButton
            label={t('auth.paywall.iAlreadyHaveAn')}
            onPress={onSignIn}
          />
        )}
        <LinkButton
          label={t('auth.paywall.restoreAPurchase')}
          onPress={restorePurchase}
        />
        <LinkButton label={t('shared.action.notNow')} onPress={onBack} />
      </LinkColumn>
    </AuthLayout>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    fine: { ...typography.small, marginTop: space.md, lineHeight: 16 },
  }),
);
