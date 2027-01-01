export enum ScanPhaseKind {
  Scanning = 'scanning',
  Looking = 'looking',
  Miss = 'miss',
  NoBarcodeInPhoto = 'noBarcodeInPhoto',
  PhotoUnreadable = 'photoUnreadable',
  Error = 'error',
}

export type ScanPhase =
  | { kind: ScanPhaseKind.Scanning }
  | { kind: ScanPhaseKind.Looking }
  | { kind: ScanPhaseKind.NoBarcodeInPhoto }
  | { kind: ScanPhaseKind.PhotoUnreadable }
  | { kind: ScanPhaseKind.Miss; barcode: string; name?: string }
  | { kind: ScanPhaseKind.Error; barcode: string };
