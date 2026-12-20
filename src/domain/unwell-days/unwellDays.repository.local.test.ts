import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { createLocalUnwellDaysRepository } from './unwellDays.repository.local';
import {
  createMemoryUnwellDaysRepository,
  type UnwellDaysRepository,
} from './unwellDays.repository';

// The local repository has to behave like the memory one the Contexts are tested against.
describe.each<[string, () => Promise<UnwellDaysRepository>]>([
  ['memory', async () => createMemoryUnwellDaysRepository()],
  [
    'local',
    async () => createLocalUnwellDaysRepository(await createMigratedSqlJsDb()),
  ],
])('%s unwell days repository', (_name, create) => {
  it('loads the unwell days in a range, ends included', async () => {
    const repo = await create();
    for (const day of ['2026-10-01', '2026-10-05', '2026-10-09'])
      await repo.add(day);
    expect((await repo.load('2026-10-01', '2026-10-05')).sort()).toEqual([
      '2026-10-01',
      '2026-10-05',
    ]);
  });

  it('adds a day once however often it is added, and removes it', async () => {
    const repo = await create();
    await repo.add('2026-10-05');
    await repo.add('2026-10-05');
    expect(await repo.load('2026-10-01', '2026-10-31')).toEqual(['2026-10-05']);
    await repo.remove('2026-10-05');
    expect(await repo.load('2026-10-01', '2026-10-31')).toEqual([]);
  });
});
