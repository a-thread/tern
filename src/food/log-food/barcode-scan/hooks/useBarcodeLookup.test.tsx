import React from 'react';
import { act, renderHook } from '@testing-library/react-native';

import { BarcodeFoodsProvider } from '@/domain/barcode-foods/BarcodeFoodsContext';
import { createMemoryBarcodeFoodsRepository } from '@/domain/barcode-foods/barcodeFoods.repository';
import { getProductByBarcode } from '@/domain/food/sources/openFoodFacts';
import { ScanPhaseKind } from '../models/scanPhase';
import { useBarcodeLookup } from './useBarcodeLookup';
import { BarcodeStatus } from '@/domain/food/models/barcodeStatus';

jest.mock('@react-navigation/native', () => ({ useFocusEffect: jest.fn() }));
jest.mock('@/domain/food/sources/openFoodFacts', () => ({
  getProductByBarcode: jest.fn(),
}));
const offLookup = getProductByBarcode as jest.Mock;

const BAR = '2999999999995';

async function setUp() {
  const repo = createMemoryBarcodeFoodsRepository();
  const onFound = jest.fn();
  const hook = renderHook(() => useBarcodeLookup(onFound), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <BarcodeFoodsProvider repo={repo}>{children}</BarcodeFoodsProvider>
    ),
  });
  return { repo, onFound, hook };
}

beforeEach(() => offLookup.mockReset());

it('finds a food added by hand for the barcode without asking Open Food Facts', async () => {
  const { repo, onFound, hook } = await setUp();
  await repo.save({
    barcode: BAR,
    item: {
      name: 'Oat bar',
      servings: 1,
      servingLabel: '1 bar',
      calories: 210,
      protein: 9,
      carbs: 24,
      fat: 8,
      tier: 3,
    },
  });
  await act(() => hook.result.current.lookup(` ${BAR} `));
  expect(offLookup).not.toHaveBeenCalled();
  expect(onFound).toHaveBeenCalledWith(
    expect.objectContaining({
      id: `barcode-${BAR}`,
      name: 'Oat bar',
      servingLabel: '1 bar',
      calories: 210,
    }),
  );
});

it('keeps the barcode of a miss, so the food added next can be remembered', async () => {
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  const { onFound, hook } = await setUp();
  await act(() => hook.result.current.lookup(BAR));
  expect(offLookup).toHaveBeenCalledWith(BAR);
  expect(onFound).not.toHaveBeenCalled();
  expect(hook.result.current.phase).toEqual({
    kind: ScanPhaseKind.Miss,
    barcode: BAR,
    name: undefined,
  });
});
