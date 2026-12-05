import React, { useMemo } from 'react';

import { createRequiredContext } from '@shared/state/createRequiredContext';
import { useToast } from '@shared/state/ToastContext';
import type { BarcodeFoodsRepository } from './barcodeFoods.repository';
import type { BarcodeFood } from './models/barcodeFood';
import { t } from '@shared/i18n/i18n';

type BarcodeFoodsContextValue = {
  /** The food added by hand for this barcode, if any. */
  find: (barcode: string) => Promise<BarcodeFood | null>;
  /** Saves in the background; a failure only means the next scan asks again. */
  remember: (food: BarcodeFood) => void;
};

const [BarcodeFoodsContext, useBarcodeFoods] =
  createRequiredContext<BarcodeFoodsContextValue>(
    'useBarcodeFoods',
    'BarcodeFoodsProvider',
  );
export { useBarcodeFoods };

/** Provided by the log-food flow, the only place barcodes are scanned. */
export function BarcodeFoodsProvider({
  repo,
  children,
}: {
  repo: BarcodeFoodsRepository;
  children: React.ReactNode;
}) {
  const toast = useToast();
  const value = useMemo<BarcodeFoodsContextValue>(
    () => ({
      find: (barcode) => repo.find(barcode),
      remember: (food) => {
        repo.save(food).catch((e) => {
          console.warn('Saving barcode food failed', e);
          toast.show(
            t('domain.barcodeFoodsContext.couldntRememberThatBarcode'),
          );
        });
      },
    }),
    [repo, toast],
  );
  return (
    <BarcodeFoodsContext.Provider value={value}>
      {children}
    </BarcodeFoodsContext.Provider>
  );
}
