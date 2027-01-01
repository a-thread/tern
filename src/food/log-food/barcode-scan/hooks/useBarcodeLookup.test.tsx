import React from 'react';
import { act, renderHook } from '@testing-library/react-native';
import { useFocusEffect } from '@react-navigation/native';

import { BarcodeFoodsProvider } from '@/domain/barcode-foods/BarcodeFoodsContext';
import { createMemoryBarcodeFoodsRepository } from '@/domain/barcode-foods/barcodeFoods.repository';
import { getProductByBarcode } from '@/domain/food/sources/openFoodFacts';
import { ScanPhaseKind } from '../models/scanPhase';
import { useBarcodeLookup } from './useBarcodeLookup';
import { pickPhoto } from '../utils/pickPhoto';
import { readBarcodeFromPhoto } from '../utils/readBarcodeFromPhoto';
import { BarcodeStatus } from '@/domain/food/models/barcodeStatus';

jest.mock('@react-navigation/native', () => ({ useFocusEffect: jest.fn() }));
const focusEffect = useFocusEffect as jest.Mock;
jest.mock('@/domain/food/sources/openFoodFacts', () => ({
  getProductByBarcode: jest.fn(),
}));
const offLookup = getProductByBarcode as jest.Mock;
jest.mock('../utils/pickPhoto', () => ({ pickPhoto: jest.fn() }));
jest.mock('../utils/readBarcodeFromPhoto', () => ({
  readBarcodeFromPhoto: jest.fn(),
}));
const pick = pickPhoto as jest.Mock;
const read = readBarcodeFromPhoto as jest.Mock;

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

beforeEach(() => {
  offLookup.mockReset();
  pick.mockReset().mockResolvedValue('file:///photo.jpg');
  read.mockReset().mockResolvedValue(BAR);
});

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

it('looks up a typed code after a miss', async () => {
  offLookup.mockResolvedValue({ status: BarcodeStatus.NotFound });
  const { hook } = await setUp();
  await act(() => hook.result.current.lookup(BAR));
  await act(() => hook.result.current.lookup('12345670'));
  expect(offLookup).toHaveBeenLastCalledWith('12345670');
});

it('looks up the barcode read from a photo', async () => {
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  expect(read).toHaveBeenCalledWith('file:///photo.jpg');
  expect(offLookup).toHaveBeenCalledWith(BAR);
});

it('goes back to scanning when the photo picker is closed', async () => {
  pick.mockResolvedValueOnce(undefined);
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  expect(read).not.toHaveBeenCalled();
  expect(hook.result.current.phase.kind).toBe(ScanPhaseKind.Scanning);
});

it('says a photo has no barcode, and lets them choose another', async () => {
  read.mockResolvedValueOnce(null);
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  expect(hook.result.current.phase.kind).toBe(ScanPhaseKind.NoBarcodeInPhoto);
  await act(() => hook.result.current.lookupPhoto());
  expect(offLookup).toHaveBeenCalledWith(BAR);
});

it('says so when a photo cannot be read', async () => {
  read.mockRejectedValueOnce(new Error('unreadable'));
  jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  expect(hook.result.current.phase.kind).toBe(ScanPhaseKind.PhotoUnreadable);
});

it('drops the result of a lookup after the screen is left', async () => {
  let answer = (_: unknown) => {};
  offLookup.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
  const { onFound, hook } = await setUp();
  const leave = focusEffect.mock.lastCall[0]();
  let looking = Promise.resolve();
  await act(async () => {
    looking = hook.result.current.lookup(BAR);
  });
  await act(async () => {
    leave();
    answer({ status: BarcodeStatus.Found, result: { id: 'late' } });
    await looking;
  });
  expect(onFound).not.toHaveBeenCalled();
});

it('keeps a miss on screen when the photo picker is closed', async () => {
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  pick.mockResolvedValueOnce(undefined);
  const { hook } = await setUp();
  await act(() => hook.result.current.lookup(BAR));
  await act(() => hook.result.current.lookupPhoto());
  expect(hook.result.current.phase.kind).toBe(ScanPhaseKind.Miss);
});

it('holds on to the chosen photo until they scan again', async () => {
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  expect(hook.result.current.photo).toBe('file:///photo.jpg');
  await act(async () => hook.result.current.scanAgain());
  expect(hook.result.current.photo).toBeUndefined();
});

it('drops the photo when a code is typed instead', async () => {
  offLookup.mockResolvedValue({ status: BarcodeStatus.NotFound });
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  await act(() => hook.result.current.lookup('12345670'));
  expect(hook.result.current.photo).toBeUndefined();
});

it('looks the same code up again after a connection error', async () => {
  offLookup.mockRejectedValueOnce(new Error('offline'));
  offLookup.mockResolvedValueOnce({ status: BarcodeStatus.NotFound });
  jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  await act(async () => hook.result.current.retry());
  expect(offLookup).toHaveBeenCalledTimes(2);
  expect(offLookup).toHaveBeenLastCalledWith(BAR);
  expect(hook.result.current.photo).toBe('file:///photo.jpg');
});

it('drops the old photo when the next one cannot be opened', async () => {
  offLookup.mockResolvedValue({ status: BarcodeStatus.NotFound });
  jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
  const { hook } = await setUp();
  await act(() => hook.result.current.lookupPhoto());
  pick.mockRejectedValueOnce(new Error('no download'));
  await act(() => hook.result.current.lookupPhoto());
  expect(hook.result.current.photo).toBeUndefined();
});
