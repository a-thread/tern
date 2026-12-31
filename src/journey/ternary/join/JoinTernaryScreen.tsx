import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { space } from '@shared/theme';
import { themedStyles } from '@shared/theme/useTheme';
import { FootNote } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { useTernaryNavigation } from '@/navigation/useAppNavigation';
import { useTernary } from '@/domain/ternary/TernaryContext';
import {
  cleanInviteCode,
  cleanTernaryName,
  firstFreeLook,
  JoinOutcome,
  TernaryRules,
} from '@/domain/ternary/models/ternary';
import type { TernaryStackParamList } from '../navigation';
import { TernaryPage } from '../components/TernaryPage/TernaryPage';
import { TernaryField } from '../components/TernaryField/TernaryField';
import { TernaryButton } from '../components/TernaryButton/TernaryButton';
import { YouFields } from '../components/YouFields/YouFields';
import { useYou } from '../hooks/useYou';
import { useTakenLooks } from './hooks/useTakenLooks';
import { NeedsPlus } from './components/NeedsPlus/NeedsPlus';
import { t } from '@shared/i18n/i18n';
import { useAnnounce } from '@shared/hooks/useAnnounce';

const JOIN_MESSAGES: Record<JoinOutcome, string | null> = {
  [JoinOutcome.Joined]: null,
  [JoinOutcome.NotFound]: t('journey.joinTernary.noTernaryHasThat'),
  [JoinOutcome.Full]: t('journey.joinTernary.thatTernaryIsFull'),
  [JoinOutcome.Already]: t('journey.joinTernary.youreAlreadyInA'),
};

/** Joining a friend's ternary: its code first (filled in from a join link), then you. */
export default function JoinTernaryScreen({
  route,
}: Partial<NativeStackScreenProps<TernaryStackParamList, 'JoinTernary'>>) {
  const s = useStyles();
  const { join, available } = useTernary();
  const toast = useToast();
  const navigation = useTernaryNavigation();
  const you = useYou();
  const linked = route?.params?.code ?? '';
  const [code, setCode] = useState(linked);
  // A second link while this is open brings its own code.
  useEffect(() => {
    if (linked) setCode(linked);
  }, [linked]);
  const taken = useTakenLooks(code);
  // A friend already flies the bird you have: move to the first free one.
  const { look, setLook } = you;
  useEffect(() => {
    if (taken.has(look)) setLook(firstFreeLook(taken, look));
  }, [taken, look, setLook]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useAnnounce(error);

  const joinIt = async () => {
    const cleaned = cleanInviteCode(code);
    const yourName = cleanTernaryName(you.name);
    if (cleaned.length !== TernaryRules.INVITE_LENGTH) {
      return setError(
        t('journey.joinTernary.inviteCodesAreLetters', {
          inviteLength: TernaryRules.INVITE_LENGTH,
        }),
      );
    }
    if (!yourName) return setError(t('journey.joinTernary.addYourName'));
    setError(null);
    setBusy(true);
    try {
      const outcome = await join(cleaned, yourName, you.look);
      if (outcome === JoinOutcome.Joined) {
        navigation.popTo('TernaryHome', { arrived: true });
      } else {
        setError(JOIN_MESSAGES[outcome]);
      }
    } catch (e) {
      console.warn('Could not join a ternary', e);
      toast.show(t('journey.joinTernary.couldntReachTernJust'));
    } finally {
      setBusy(false);
    }
  };

  // No account with Plus (from a join link, say): the way to it, keeping the code.
  if (!available) {
    return (
      <TernaryPage title={t('journey.joinTernary.joinATernary')}>
        <NeedsPlus code={cleanInviteCode(code)} />
      </TernaryPage>
    );
  }

  return (
    <TernaryPage title={t('journey.joinTernary.joinATernary')}>
      <TernaryField
        label={t('journey.joinTernary.inviteCode')}
        value={code}
        onChangeText={(v) => {
          setCode(v);
          setError(null);
        }}
        code
        maxLength={TernaryRules.INVITE_LENGTH + 2}
      />
      <FootNote>{t('journey.joinTernary.askWhoeverStartedThe')}</FootNote>
      <YouFields
        name={you.name}
        onName={(v) => {
          you.setName(v);
          setError(null);
        }}
        look={you.look}
        onLook={you.setLook}
        taken={taken}
      />
      {error ? (
        <Text style={s.error} accessibilityLiveRegion='polite'>
          {error}
        </Text>
      ) : null}
      <TernaryButton
        label={t('journey.joinTernary.join')}
        onPress={joinIt}
        disabled={busy}
      />
    </TernaryPage>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    error: { ...typography.meta, color: colors.danger, marginBottom: space.sm },
  }),
);
