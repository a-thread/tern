import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { Group, GroupLabel } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { useToast } from '@shared/state/ToastContext';
import { confirm } from '@shared/utils/confirm';
import { useSync } from '@/domain/sync/SyncContext';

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
      toast.show("Couldn't log out — please try again.");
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
          title: 'Not everything has synced',
          message: `${waiting} ${waiting === 1 ? 'change hasn’t' : 'changes haven’t'} reached your account yet. They stay on this phone and sync when you log back in.`,
          action: 'Log out',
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
      <GroupLabel>Account</GroupLabel>
      <Group>
        <Pressable
          style={s.row}
          onPress={logOut}
          disabled={busy}
          accessibilityRole='button'
        >
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Log out</Text>
            <Text style={s.sub}>
              {auth.session.user.email ?? 'End this session on this phone'}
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
      paddingVertical: 12,
    },
    title: typography.rowTitle,
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
  }),
);
