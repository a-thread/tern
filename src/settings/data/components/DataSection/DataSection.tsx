import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { themedStyles } from '@shared/theme/useTheme';
import { Group } from '@shared/components/ui';
import { useAuth } from '@/domain/auth/AuthContext';
import { useToast } from '@shared/state/ToastContext';
import { useData } from '@/domain/settings/DataContext';
import { confirm } from '@shared/utils/confirm';
import { parseTernExport } from '@/domain/settings/models/ternExport';
import { ExportOutcome, pickExport, saveExport } from './utils/backupFile';
import { usePlusLapsed } from '@/settings/hooks/usePlusLapsed';
import { manageSubscription } from '../../utils/manageSubscription';
import { useSubscription } from '@/domain/subscription/SubscriptionContext';
import { storeName } from '@shared/utils/storeApp';
import { t } from '@shared/i18n/i18n';
import { space } from '@shared/theme';

/** Account with Plus, phone otherwise. Once Plus has ended, erasing reaches both. */
export function DataSection() {
  const s = useStyles();
  const data = useData();
  const auth = useAuth();
  const signedIn = Boolean(auth?.session);
  const lapsed = usePlusLapsed();
  // Where a restore lands: the phone, unless signed in with Plus (then the account).
  const onPhone = !signedIn || lapsed;
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  // A store subscription that will charge again: deleting the account doesn't stop it.
  const plus = useSubscription();
  const stillCharging =
    signedIn &&
    plus.checkedFor === auth?.session?.user.id &&
    plus.status.active &&
    plus.status.renews &&
    plus.status.expiresAt !== null;

  const exportData = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { outcome, savedAs } = await saveExport(await data.exportAll());
      if (outcome === ExportOutcome.Saved)
        toast.show(t('settings.dataSection.saved', { savedAs: savedAs ?? '' }));
    } catch (e) {
      console.warn('Could not export data', e);
      toast.show(t('settings.dataSection.couldntExportYourData'));
    } finally {
      setBusy(false);
    }
  };

  const restoreData = async () => {
    if (busy) return;
    let text: string | null;
    try {
      text = await pickExport();
    } catch (e) {
      console.warn('Could not read the chosen file', e);
      toast.show(t('settings.dataSection.couldntOpenThatFile'));
      return;
    }
    if (text === null) return;
    const parsed = parseTernExport(text);
    if (!parsed.ok) {
      toast.show(parsed.message);
      return;
    }
    confirm({
      title: t('settings.dataSection.restoreFromThisFile'),
      // Restoring adds; starting over from the file is "Delete my data" first, so say how.
      message: onPhone
        ? t('settings.dataSection.everythingInTheExport')
        : t('settings.dataSection.everythingInTheExport2'),
      action: t('settings.dataSection.restore'),
      destructive: false,
      onConfirm: async () => {
        setBusy(true);
        try {
          // Tern reloads itself once the rows are in.
          const added = await data.importAll(parsed.copy, {
            // What the dialog above promised.
            keepSettings: !onPhone,
          });
          toast.show(
            added
              ? t('settings.dataSection.restoredEntries', { count: added })
              : t('settings.dataSection.everythingInThatFile'),
          );
        } catch (e) {
          console.warn('Could not restore data', e);
          toast.show(t('settings.dataSection.couldntRestoreThatFile'));
        } finally {
          setBusy(false);
        }
      },
    });
  };

  const deleteData = () => {
    if (busy) return;
    confirm({
      title: t('settings.dataSection.deleteAllYourData'),
      message: signedIn
        ? t('settings.dataSection.thisErasesYourFood')
        : t('settings.dataSection.thisErasesYourFood4'),
      action: t('settings.dataSection.delete'),
      onConfirm: async () => {
        setBusy(true);
        try {
          // On the phone, Tern reloads itself once the data is gone.
          await data.deleteAll();
        } catch (e) {
          console.warn('Could not delete data', e);
          toast.show(t('settings.dataSection.couldntDeleteYourData'));
          setBusy(false);
          return;
        }
        // The data is gone, so ending the session is best effort.
        try {
          if (signedIn) await auth?.signOut();
        } catch (e) {
          console.warn('Could not sign out after deleting the data', e);
          toast.show(t('settings.logOutSection.couldntLogOutPlease'));
          setBusy(false);
        }
      },
    });
  };

  const openStore = () =>
    manageSubscription().catch((e) => {
      console.warn('Could not open the store', e);
      toast.show(
        t('settings.dataSection.couldntOpenCancelTern', {
          storeName: storeName(),
        }),
      );
    });

  const deleteAccount = () => {
    if (busy) return;
    const store = storeName();
    confirm({
      title: t('settings.dataSection.deleteYourAccount'),
      message: stillCharging
        ? t('settings.dataSection.thisPermanentlyDeletesYour', { store })
        : t('settings.dataSection.thisPermanentlyDeletesYour2'),
      action: t('settings.dataSection.deleteAccount'),
      also: stillCharging
        ? {
            text: t('settings.dataSection.open', { store }),
            onPress: openStore,
          }
        : undefined,
      onConfirm: async () => {
        setBusy(true);
        try {
          await data.deleteAccount();
        } catch (e) {
          console.warn('Could not delete account', e);
          toast.show(t('settings.dataSection.couldntDeleteYourAccount'));
          setBusy(false);
          return;
        }
        // The login is gone, so ending the session is best effort.
        try {
          await auth?.signOut();
        } catch (e) {
          console.warn('Could not sign out after deleting the account', e);
        }
      },
    });
  };

  // Shorter on the phone: with Plus ended, erasing just the data has little point.
  const synced = signedIn && !lapsed;
  return (
    <Group>
      <Pressable
        style={s.row}
        onPress={exportData}
        disabled={busy}
        accessibilityRole='button'
      >
        <View style={{ flex: 1 }}>
          <Text style={s.title}>{t('settings.dataSection.exportMyData')}</Text>
          <Text style={s.sub}>
            {synced
              ? t('settings.dataSection.saveAFileOf')
              : t('settings.dataSection.saveAFileOf2')}
          </Text>
        </View>
      </Pressable>
      {data.canImport ? (
        <Pressable
          style={s.row}
          onPress={restoreData}
          disabled={busy}
          accessibilityRole='button'
        >
          <View style={{ flex: 1 }}>
            <Text style={s.title}>
              {t('settings.dataSection.restoreFromAFile')}
            </Text>
            <Text style={s.sub}>
              {synced
                ? t('settings.dataSection.addBackWhatsIn')
                : t('settings.dataSection.addBackWhatsIn2')}
            </Text>
          </View>
        </Pressable>
      ) : null}
      {!lapsed ? (
        <Pressable
          style={s.row}
          onPress={deleteData}
          disabled={busy}
          accessibilityRole='button'
        >
          <View style={{ flex: 1 }}>
            <Text style={[s.title, s.danger]}>
              {t('settings.dataSection.deleteMyData')}
            </Text>
            <Text style={s.sub}>
              {synced
                ? t('settings.dataSection.eraseEverythingYouveLogged')
                : t('settings.dataSection.eraseEverythingOnThis')}
            </Text>
          </View>
        </Pressable>
      ) : null}
      {signedIn ? (
        <Pressable
          style={s.row}
          onPress={deleteAccount}
          disabled={busy}
          accessibilityRole='button'
        >
          <View style={{ flex: 1 }}>
            <Text style={[s.title, s.danger]}>
              {t('settings.dataSection.deleteMyAccount')}
            </Text>
            <Text style={s.sub}>
              {t('settings.dataSection.closeYourAccountAnd')}
            </Text>
          </View>
        </Pressable>
      ) : null}
    </Group>
  );
}

const useStyles = themedStyles(({ colors, typography }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      paddingVertical: space.md,
    },
    title: typography.rowTitle,
    danger: { color: colors.danger },
    sub: { ...typography.caption, marginTop: 2, lineHeight: 16 },
  }),
);
