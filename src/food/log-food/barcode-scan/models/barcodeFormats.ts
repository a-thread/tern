import type { BarcodeType } from 'expo-camera';

export class BarcodeFormats {
  static readonly RETAIL: BarcodeType[] = ['ean13', 'ean8', 'upc_a', 'upc_e'];
}
