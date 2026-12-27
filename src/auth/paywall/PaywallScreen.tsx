import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { storeName } from '@shared/utils/storeApp';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import {
  Plan,
  type PlanOption,
  savingsLabel,
  Tier,
  yearlySavings,
} from '@/domain/subscription/models/subscription';
import { AuthBanner } from '../components/AuthBanner';
import { BulletList } from '../components/BulletList/BulletList';
import { AuthLayout } from '../components/AuthLayout';
import { LinkButton } from '@shared/components/LinkButton/LinkButton';
import { LinkColumn } from '../components/LinkColumn';
import { SubmitButton } from '../components/SubmitButton';
import { useSubmit } from '../hooks/useSubmit';
import { LegalLinks } from '@shared/components/LegalLinks/LegalLinks';
import { PlanChoice } from './components/PlanChoice/PlanChoice';
import { t } from '@shared/i18n/i18n';

const STORE = storeName();
/** What Supporter adds, said plainly under its name. */
const SUPPORTER_THANKS = t('auth.paywall.everythingInPlusWith');

// Honest about what's free: the phone's own backup and export already keep a log safe, so
// Plus is the log on every phone, and keeping Tern going.
const WHAT_PLUS_ADDS = [
  t('auth.paywall.yourLogOnEvery'),
  t('auth.paywall.ternKeptGoingWith'),
];

const FOUNDING_NOTE = t('auth.paywall.foundingPriceKeptWhile');

/**
 * Tern Plus. Leaving here changes nothing. Once Plus is on (bought or restored) whoever
 * showed it moves on.
 */
export default function PaywallScreen({
  onBack,
  onSignIn,
}: {
  onBack: () => void;
  /** Given where someone signed out may already have an account. */
  onSignIn?: () => void;
}) {
  const s = useStyles();
  const { ready, plans, purchase, restore } = useSubscription();
  const [chosen, setChosen] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const { busy, error, run } = useSubmit(
    t('auth.paywall.couldntReachPleaseTry', { store: STORE }),
  );

  // The first plan (yearly when there is one) starts out chosen.
  useEffect(() => {
    if (!chosen && plans.length) setChosen(plans[0].id);
  }, [chosen, plans]);

  const buy = async () => {
    if (!chosen) return;
    setInfo(null);
    // Backing out of the store's sheet just leaves the paywall where it was.
    await run(async () => {
      await purchase(chosen);
    });
  };

  const restorePurchase = async () => {
    setInfo(null);
    let found = true;
    const ok = await run(async () => {
      found = await restore();
    });
    if (ok && !found) {
      setInfo(t('auth.paywall.noTernPlusPurchase', { store: STORE }));
    }
  };

  const unavailable = ready && !plans.length;
  // What yearly saves over paying monthly, worked out from the store's own prices.
  const savings = yearlySavings(plans);
  const yearlyNote = savings ? savingsLabel(savings) : undefined;
  // Plus yearly carries the founding price while it's on sale, else what it saves.
  // Supporter gets no badge: nothing on the paywall leans towards it.
  const noteFor = (option: PlanOption) => {
    if (option.tier !== Tier.Plus || option.plan !== Plan.Annual)
      return undefined;
    return option.founding ? FOUNDING_NOTE : yearlyNote;
  };

  return (
    <AuthLayout
      showMark
      title={t('auth.paywall.ternPlus')}
      subtitle={t('auth.paywall.everythingInTernStays')}
      onBack={onBack}
    >
      <AuthBanner variant='error' message={error || null} />
      <AuthBanner
        variant='info'
        message={unavailable ? t('auth.paywall.ternPlusCantBe') : info}
      />

      <BulletList items={WHAT_PLUS_ADDS.map((text) => ({ text }))} />

      {plans.map((option) => (
        <PlanChoice
          key={option.id}
          option={option}
          chosen={option.id === chosen}
          note={noteFor(option)}
          description={
            option.tier === Tier.Supporter ? SUPPORTER_THANKS : undefined
          }
          onChoose={() => setChosen(option.id)}
        />
      ))}

      <SubmitButton
        label={t('auth.paywall.continue')}
        busyLabel={t('auth.paywall.waitingForTheStore')}
        busy={busy}
        disabled={!chosen}
        onPress={buy}
      />
      <Text style={s.fine}>
        {t('auth.paywall.paidThroughRenewsUntil', { store: STORE })}
      </Text>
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
