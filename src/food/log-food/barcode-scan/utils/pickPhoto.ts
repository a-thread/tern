import { launchImageLibraryAsync } from 'expo-image-picker';

/** The system photo picker, which needs no access to the library. Undefined if closed. */
export async function pickPhoto(): Promise<string | undefined> {
  const picked = await launchImageLibraryAsync({ mediaTypes: ['images'] });
  return picked.canceled ? undefined : picked.assets[0]?.uri;
}
