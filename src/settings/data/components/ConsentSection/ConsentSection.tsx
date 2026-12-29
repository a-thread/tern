import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { Group } from '@shared/components/ui';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { dayKey, formatLongDate } from '@shared/utils/date';
import { useHealthConsent } from '@/domain/consent/HealthConsentContext';
import { t } from '@shared/i18n/i18n';
import { space } from '@shared/theme';

/** For an account with Plus: withdrawing is as easy as agreeing was, and agreeing can come later. */
export function ConsentSection() {
  const s = useStyles();
  const consent = useHealthConsent();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (!consent) return null;

  if (!consent.given) {
    return (
      <Group>
        <Pressable
          style={s.row}
          onPress={consent.ask}
          accessibilityRole='button'
          accessibilityLabel={t('settings.consentSection.healthDataConsentNot')}
        >
          <View style={s.text}>
            <Text style={s.title}>
              {t('settings.consentSection.turnOnSync')}
            </Text>
            <Text style={s.sub}>
              {t('settings.consentSection.yourLogIsOnly')}
            </Text>
          </View>
        </Pressable>
      </Group>
    );
  }

  const since = formatLongDate(dayKey(new Date(consent.given.consentedAt)), {
    inSentence: true,
  });
  const withdraw = () => {
    if (busy) return;
    confirm({
      title: t('settings.consentSection.withdrawConsent'),
      message: t('settings.consentSection.ternStopsSyncingAnd'),
      action: t('settings.consentSection.withdraw'),
      onConfirm: async () => {
        setBusy(true);
        try {
          await consent.withdraw();
        } catch (e) {
          console.warn('Could not withdraw health data consent', e);
          toast.show(t('settings.consentSection.couldntWithdrawConsentPlease'));
          setBusy(false);
        }
      },
    });
  };

  return (
    <Group>
      <Pressable
        style={s.row}
        onPress={withdraw}
        disabled={busy}
        accessibilityRole='button'
        accessibilityLabel={t(
          'settings.consentSection.healthDataConsentGiven',
          { since },
        )}
      >
        <View style={s.text}>
          <Text style={[s.title, s.danger]}>
            {t('settings.consentSection.withdrawConsent2')}
          </Text>
          <Text style={s.sub}>
            {t('settings.consentSection.youAgreedOnTo', { since })}
          </Text>
        </View>
      </Pressable>
    </Group>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: { paddingHorizontal: 13, paddingVertical: space.md },
    text: { flex: 1 },
    title: { ...typography.rowTitle },
    danger: { color: colors.danger },
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
  }),
);
