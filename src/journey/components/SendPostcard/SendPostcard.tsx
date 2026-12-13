import React, { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius, space } from '@shared/theme';
import { themedStyles, useTheme } from '@shared/theme/useTheme';
import { Icon } from '@shared/components/ui';
import { useTernary } from '@/domain/ternary/TernaryContext';
import { hasSent } from '@/domain/ternary/models/postcards';
import { t } from '@shared/i18n/i18n';

enum SendState {
  Idle,
  Sending,
  Sent,
  Failed,
}

/**
 * On a stop's card (the one that celebrates reaching it, or a past stop opened from Journey):
 * a quiet offer to send your ternary a postcard from it. Only in a ternary that isn't hidden,
 * and not once it's been sent; it's never asked twice, and nothing happens if it's left alone.
 */
export function SendPostcard({
  stopId,
  name,
}: {
  stopId: string;
  name: string;
}) {
  const { colors } = useTheme();
  const s = useStyles();
  const { ternary, hidden, sendPostcard } = useTernary();
  const [state, setState] = useState(SendState.Idle);
  if (!ternary || hidden) return null;
  if (state === SendState.Idle && hasSent(ternary.postcards, stopId))
    return null;

  const busy = state === SendState.Sending || state === SendState.Sent;
  const send = async () => {
    if (busy) return;
    setState(SendState.Sending);
    try {
      await sendPostcard(stopId);
      setState(SendState.Sent);
    } catch (e) {
      console.warn('Could not send a postcard', e);
      setState(SendState.Failed);
    }
  };

  // Short on the button, which already sits on the stop's own card; the whole sentence for a
  // screen reader, which hears it out of that context.
  const label = {
    [SendState.Idle]: t('journey.sendPostcard.sendAPostcard'),
    [SendState.Sending]: t('journey.sendPostcard.sending'),
    [SendState.Sent]: t('journey.sendPostcard.postcardSent'),
    [SendState.Failed]: t('journey.sendPostcard.couldntSendItTry'),
  }[state];
  const spoken =
    state === SendState.Sent
      ? t('journey.sendPostcard.postcardSentTo', { name: ternary.name })
      : state === SendState.Idle
        ? t('journey.sendPostcard.sendAPostcardFrom', {
            name: ternary.name,
            name2: name,
          })
        : label;

  return (
    <Pressable
      style={[s.button, state === SendState.Sent && s.sent]}
      onPress={send}
      disabled={busy}
      accessibilityRole='button'
      accessibilityLabel={spoken}
      accessibilityState={{ disabled: busy }}
    >
      <Icon
        name={state === SendState.Sent ? 'check' : 'email-outline'}
        size={16}
        color={colors.sunLight}
      />
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const useStyles = themedStyles(({ colors }) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.sm,
      minHeight: 44,
      marginTop: space.md,
      paddingHorizontal: space.md,
      borderRadius: radius.pill,
      backgroundColor: colors.chipOnDark,
    },
    sent: { opacity: 0.85 },
    label: {
      fontFamily: font.semibold,
      fontSize: 13,
      color: colors.onDark,
      flexShrink: 1,
    },
  }),
);
