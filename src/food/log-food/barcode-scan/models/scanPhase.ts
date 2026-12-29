export enum ScanPhaseKind {
  Scanning = 'scanning',
  Looking = 'looking',
  Miss = 'miss',
  Error = 'error',
}

export type ScanPhase =
  | { kind: ScanPhaseKind.Scanning }
  | { kind: ScanPhaseKind.Looking }
  | { kind: ScanPhaseKind.Miss; barcode: string; name?: string }
  | { kind: ScanPhaseKind.Error };
