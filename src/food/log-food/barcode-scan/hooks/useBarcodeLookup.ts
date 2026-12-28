import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { FoodApiError } from '@/domain/food/sources/http';
import { useBarcodeFoods } from '@/domain/barcode-foods/BarcodeFoodsContext';
import { loggedAsResult } from '../../models/recentFoods';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { getProductByBarcode } from '../../sources/openFoodFacts';
import { BarcodeStatus } from '../../models/barcodeStatus';
import { ScanPhaseKind, type ScanPhase } from '../models/scanPhase';

/** One lookup at a time, since the camera fires repeatedly. Refocusing starts a fresh scan. */
export function useBarcodeLookup(onFound: (result: SearchResult) => void) {
  const [phase, setPhase] = useState<ScanPhase>({
    kind: ScanPhaseKind.Scanning,
  });
  const busy = useRef(false);
  const barcodeFoods = useBarcodeFoods();

  const scanAgain = useCallback(() => {
    busy.current = false;
    setPhase({ kind: ScanPhaseKind.Scanning });
  }, []);

  // Coming back from the details screen (or first arriving) starts a fresh scan.
  useFocusEffect(scanAgain);

  const lookup = async (raw: string) => {
    if (busy.current) return;
    busy.current = true;
    setPhase({ kind: ScanPhaseKind.Looking });
    const code = raw.trim();
    // A food they added for this barcode wins over Open Food Facts.
    const mine = await barcodeFoods.find(code).catch(() => null);
    if (mine) {
      onFound({ ...loggedAsResult(mine.item), id: `barcode-${code}` });
      return;
    }
    try {
      const res = await getProductByBarcode(code);
      if (res.status === BarcodeStatus.Found) {
        // Stay on "looking" until this screen regains focus (see above).
        onFound(res.result);
        return;
      }
      setPhase({
        kind: ScanPhaseKind.Miss,
        barcode: code,
        name: res.status === BarcodeStatus.NoNutrition ? res.name : undefined,
      });
    } catch (e) {
      console.warn(
        'Barcode lookup failed',
        e instanceof FoodApiError ? e.kind : e,
      );
      setPhase({ kind: ScanPhaseKind.Error });
    }
  };

  return { phase, lookup, scanAgain };
}
