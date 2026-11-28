import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { createLocalBarcodeFoodsRepository } from './barcodeFoods.repository.local';
import {
  createMemoryBarcodeFoodsRepository,
  type BarcodeFoodsRepository,
} from './barcodeFoods.repository';
import type { BarcodeFood } from './models/barcodeFood';

const food = (barcode: string, name: string): BarcodeFood => ({
  barcode,
  item: {
    name,
    servings: 1,
    servingLabel: '1 bar',
    calories: 210,
    protein: 9,
    carbs: 24,
    fat: 8,
    tier: 3,
  },
});

// The local repository has to behave like the memory one the Contexts are tested against.
describe.each<[string, () => Promise<BarcodeFoodsRepository>]>([
  ['memory', async () => createMemoryBarcodeFoodsRepository()],
  [
    'local',
    async () =>
      createLocalBarcodeFoodsRepository(await createMigratedSqlJsDb()),
  ],
])('%s barcode foods repository', (_name, create) => {
  it('finds a saved food by its barcode, and nothing for another', async () => {
    const repo = await create();
    await repo.save(food('2999999999995', 'Oat bar'));
    expect(await repo.find('2999999999995')).toEqual(
      food('2999999999995', 'Oat bar'),
    );
    expect(await repo.find('0000000000017')).toBeNull();
  });

  it('replaces the food on saving the same barcode again', async () => {
    const repo = await create();
    await repo.save(food('2999999999995', 'Oat bar'));
    await repo.save(food('2999999999995', 'Oat bar, chocolate'));
    expect((await repo.find('2999999999995'))?.item.name).toBe(
      'Oat bar, chocolate',
    );
  });
});
