import React from 'react';

import { FootNote, Group, GroupLabel, Row } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { storeName } from '@shared/utils/storeApp';
import { useAuth } from '@/domain/auth/AuthContext';
import { useRootNavigation } from '@/navigation/useAppNavigation';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { PlusAction, plusSummary } from './models/plusSummary';
import { usePlusLapsed } from '@/settings/hooks/usePlusLapsed';
import { manageSubscription } from '../../utils/manageSubscription';
import { LogHome, logHome } from '@/settings/models/logHome';
import {
  MarkVariant,
  LogHomeMark,
} from '@/settings/components/LogHomeMark/LogHomeMark';
import { t } from '@shared/i18n/i18n';

/** One row on the phone so the screen stays short. Needs an account backend. */
export function PlusSection() {
  const auth = useAuth();
  const plus = useSubscription();
  const lapsed = usePlusLapsed();
  const toast = useToast();
  const navigation = useRootNavigation();
  if (!auth) return null;

  const store = storeName();
  const userId = auth.session?.user.id ?? null;
  const home = logHome({ signedIn: userId !== null, lapsed });
  const { title, summary, link, footnote, action } = plusSummary({
    signedIn: userId !== null,
    known: plus.checkedFor === userId && plus.known,
    lapsed,
    status: plus.status,
    store,
  });

  const openStore = () =>
    manageSubscription().catch((e) => {
      console.warn('Could not open the store', e);
      toast.show(t('settings.plusSection.couldntOpenManageTern', { store }));
    });

  const press = () => {
    switch (action) {
      case PlusAction.Subscribe:
        // Buying needs no account; a signed-out buyer is offered one from this row after.
        navigation.navigate('Plus');
        return;
      case PlusAction.MakeAccount:
        // Bought, but no account yet: making one is the usual next step, and changing plan
        // or cancelling has to stay in reach too, since there's no account page to find it on.
        confirm({
          title: t('settings.plusSection.ternPlusIsOn'),
          message: t('settings.plusSection.makeYourAccountTo', { store }),
          action: t('settings.plusSection.makeAccount'),
          destructive: false,
          cancel: t('shared.action.notNow'),
          also: {
            text: t('settings.plusSection.open', { store }),
            onPress: openStore,
          },
          onConfirm: () => auth.openSignIn({ toSignUp: true }),
        });
        return;
      case PlusAction.Renew:
        auth.openSignIn();
        return;
      case PlusAction.Manage:
        // Says where cancelling is before leaving the app, and that it costs no data.
        confirm({
          title: t('settings.plusSection.manageTernPlus'),
          message: t('settings.plusSection.changePlanOrCancel', { store }),
          action: t('settings.plusSection.open', { store }),
          destructive: false,
          cancel: t('shared.action.notNow'),
          onConfirm: openStore,
        });
        return;
      case PlusAction.None:
        return;
    }
  };

  const tappable = action !== PlusAction.None;
  return (
    <>
      {home === LogHome.Account ? (
        <GroupLabel>{t('settings.plusSection.ternPlus')}</GroupLabel>
      ) : null}
      <Group>
        <Row
          title={title}
          sub={summary}
          subLink={link}
          icon={<LogHomeMark home={home} variant={MarkVariant.Badge} />}
          chevron={tappable}
          onPress={tappable ? press : undefined}
        />
      </Group>
      {footnote ? <FootNote>{footnote}</FootNote> : null}
    </>
  );
}
