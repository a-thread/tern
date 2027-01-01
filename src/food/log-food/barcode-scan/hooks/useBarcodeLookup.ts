import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

import { FoodApiError } from '@/domain/food/sources/http';
import { useBarcodeFoods } from '@/domain/barcode-foods/BarcodeFoodsContext';
import { loggedAsResult } from '../../models/recentFoods';
import type { SearchResult } from '@/domain/food/sources/searchResult';
import { getProductByBarcode } from '@/domain/food/sources/openFoodFacts';
import { BarcodeStatus } from '@/domain/food/models/barcodeStatus';
import { ScanPhaseKind, type ScanPhase } from '../models/scanPhase';
import { pickPhoto } from '../utils/pickPhoto';
import { readBarcodeFromPhoto } from '../utils/readBarcodeFromPhoto';

/** One lookup at a time, since the camera fires repeatedly. Refocusing starts a fresh scan. */
export function useBarcodeLookup(onFound: (result: SearchResult) => void) {
  const [phase, setPhase] = useState<ScanPhase>({
    kind: ScanPhaseKind.Scanning,
  });
  // The picture chosen, shown in place of the camera while it is what was looked up.
  const [photo, setPhoto] = useState<string>();
  const busy = useRef(false);
  // Goes up on leaving the screen, so a late answer can't pull them back.
  const visit = useRef(0);
  const barcodeFoods = useBarcodeFoods();

  const scanAgain = useCallback(() => {
    busy.current = false;
    setPhoto(undefined);
    setPhase({ kind: ScanPhaseKind.Scanning });
  }, []);

  useFocusEffect(
    useCallback(() => {
      scanAgain();
      return () => {
        visit.current += 1;
      };
    }, [scanAgain]),
  );

  const find = async (raw: string) => {
    if (busy.current) return;
    busy.current = true;
    setPhase({ kind: ScanPhaseKind.Looking });
    const code = raw.trim();
    const startedOn = visit.current;
    const left = () => visit.current !== startedOn;
    // A food they added for this barcode wins over Open Food Facts.
    const mine = await barcodeFoods.find(code).catch(() => null);
    if (left()) return;
    if (mine) {
      onFound({ ...loggedAsResult(mine.item), id: `barcode-${code}` });
      return;
    }
    try {
      const res = await getProductByBarcode(code);
      if (left()) return;
      if (res.status === BarcodeStatus.Found) {
        // Stay on "looking" until this screen regains focus (see above).
        onFound(res.result);
        return;
      }
      busy.current = false;
      setPhase({
        kind: ScanPhaseKind.Miss,
        barcode: code,
        name: res.status === BarcodeStatus.NoNutrition ? res.name : undefined,
      });
    } catch (e) {
      if (left()) return;
      console.warn(
        'Barcode lookup failed',
        e instanceof FoodApiError ? e.kind : e,
      );
      busy.current = false;
      setPhase({ kind: ScanPhaseKind.Error, barcode: code });
    }
  };

  const lookup = (raw: string) => {
    if (!busy.current) setPhoto(undefined);
    return find(raw);
  };

  /** Asks again for the code that couldn't be reached, keeping its photo. */
  const retry = () => {
    if (phase.kind === ScanPhaseKind.Error) return find(phase.barcode);
  };

  const lookupPhoto = async () => {
    if (busy.current) return;
    // Also stops the camera reading a barcode behind the photo picker.
    busy.current = true;
    const before = phase;
    setPhase({ kind: ScanPhaseKind.Looking });
    const startedOn = visit.current;
    let uri: string | undefined;
    try {
      uri = await pickPhoto();
      if (!uri) {
        busy.current = false;
        return setPhase(before);
      }
      setPhoto(uri);
      const code = await readBarcodeFromPhoto(uri);
      if (visit.current !== startedOn) return;
      if (code) {
        busy.current = false;
        return find(code);
      }
      busy.current = false;
      setPhase({ kind: ScanPhaseKind.NoBarcodeInPhoto });
    } catch (e) {
      if (visit.current !== startedOn) return;
      console.warn('Could not read the photo', e);
      // Undefined when the picker failed, so an earlier photo doesn't stay up.
      setPhoto(uri);
      busy.current = false;
      setPhase({ kind: ScanPhaseKind.PhotoUnreadable });
    }
  };

  return { phase, photo, lookup, lookupPhoto, retry, scanAgain };
}
