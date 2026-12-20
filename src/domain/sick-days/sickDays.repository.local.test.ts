import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { createLocalSickDaysRepository } from './sickDays.repository.local';
import {
  createMemorySickDaysRepository,
  type SickDaysRepository,
} from './sickDays.repository';

// The local repository has to behave like the memory one the Contexts are tested against.
describe.each<[string, () => Promise<SickDaysRepository>]>([
  ['memory', async () => createMemorySickDaysRepository()],
  [
    'local',
    async () => createLocalSickDaysRepository(await createMigratedSqlJsDb()),
  ],
])('%s sick days repository', (_name, create) => {
  it('loads the sick days in a range, ends included', async () => {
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
