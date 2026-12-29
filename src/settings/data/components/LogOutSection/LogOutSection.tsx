import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { Group, GroupLabel } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useSync } from '@/domain/sync/SyncContext';
import { t } from '@shared/i18n/i18n';
import { space } from '@shared/theme';

export function LogOutSection() {
  const s = useStyles();
  const auth = useAuth();
  const toast = useToast();
  const sync = useSync();
  const [busy, setBusy] = useState(false);
  if (!auth?.session) return null;

  const signOut = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.warn('Could not log out', e);
      toast.show(t('settings.logOutSection.couldntLogOutPlease'));
      setBusy(false);
    }
  };

  // What hasn't reached the account yet is sent first; anything still waiting is asked about.
  const logOut = async () => {
    if (busy) return;
    setBusy(true);
    if (sync) {
      await sync.syncNow();
      const waiting = await sync.pending();
      if (waiting > 0) {
        setBusy(false);
        confirm({
          title: t('settings.logOutSection.notEverythingHasSynced'),
          message: t('settings.logOutSection.changesHaventReachedYour', {
            count: waiting,
          }),
          action: t('settings.logOutSection.logOut'),
          destructive: false,
          onConfirm: () => {
            setBusy(true);
            return signOut();
          },
        });
        return;
      }
    }
    await signOut();
  };

  return (
    <>
      <GroupLabel>{t('settings.logOutSection.account')}</GroupLabel>
      <Group>
        <Pressable
          style={s.row}
          onPress={logOut}
          disabled={busy}
          accessibilityRole='button'
        >
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{t('settings.logOutSection.logOut')}</Text>
            <Text style={s.sub}>
              {auth.session.user.email ??
                t('settings.logOutSection.endThisSessionOn')}
            </Text>
          </View>
        </Pressable>
      </Group>
    </>
  );
}

const useStyles = themedStyles(({ typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      paddingVertical: space.md,
    },
    title: typography.rowTitle,
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
  }),
);
