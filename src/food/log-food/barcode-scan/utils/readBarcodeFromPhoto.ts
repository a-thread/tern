import { Platform } from 'react-native';
import { requireNativeModule } from 'expo';
import { scanFromURLAsync } from 'expo-camera';

import { BarcodeFormats } from '../models/barcodeFormats';

type BarcodeImage = { scan: (uri: string) => Promise<string | null> };

/** Null when the photo has no retail barcode. */
export async function readBarcodeFromPhoto(
  uri: string,
): Promise<string | null> {
  if (Platform.OS === 'ios')
    return requireNativeModule<BarcodeImage>('BarcodeImage').scan(uri);
  const [found] = await scanFromURLAsync(uri, BarcodeFormats.RETAIL);
  return found?.data ?? null;
}
