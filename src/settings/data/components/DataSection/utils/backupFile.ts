import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform, Share } from 'react-native';

import {
  exportFileName,
  type TernExport,
} from '@/domain/settings/models/ternExport';
import { t } from '@shared/i18n/i18n';

export enum ExportOutcome {
  /** Written to a folder the person chose: `savedAs` names the file. */
  Saved = 'saved',
  /** Handed to the share sheet, which says nothing about where it went. */
  Shared = 'shared',
  Cancelled = 'cancelled',
}

/** An export is the whole log in plain text, so no copy of it stays in the cache. */
function removeCached(file: File) {
  try {
    file.delete();
  } catch (e) {
    console.warn('Could not remove the cached export', e);
  }
}

/**
 * Android uses a folder picker (its share sheet can't save to the device); iPhone's share
 * sheet has "Save to Files". Falls back to sharing the text.
 */
export async function saveExport(
  copy: TernExport,
): Promise<{ outcome: ExportOutcome; savedAs?: string }> {
  const json = JSON.stringify(copy, null, 2);
  const name = exportFileName();

  if (Platform.OS === 'android') {
    // Backing out of the picker is the only way it fails without a folder.
    const folder = await Directory.pickDirectoryAsync().catch(() => null);
    if (!folder) return { outcome: ExportOutcome.Cancelled };
    folder.createFile(name, 'application/json').write(json);
    return { outcome: ExportOutcome.Saved, savedAs: name };
  }

  if (!(await Sharing.isAvailableAsync())) {
    await Share.share({
      title: t('settings.backupFile.ternData'),
      message: json,
    });
    return { outcome: ExportOutcome.Shared };
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(json);
  try {
    await Sharing.shareAsync(file.uri, {
      mimeType: 'application/json',
      UTI: 'public.json',
      dialogTitle: t('settings.backupFile.saveYourTernData'),
    });
  } finally {
    removeCached(file);
  }
  return { outcome: ExportOutcome.Shared };
}

/** Lets the person choose an export to restore from; null when they back out. */
export async function pickExport(): Promise<string | null> {
  const picked = await DocumentPicker.getDocumentAsync({
    // Some file apps label JSON as plain text or as nothing in particular.
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
  });
  if (picked.canceled || !picked.assets.length) return null;
  const file = new File(picked.assets[0].uri);
  try {
    return await file.text();
  } finally {
    removeCached(file);
  }
}
