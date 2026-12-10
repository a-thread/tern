import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { createLocalDigestionRepository } from './digestion.repository.local';
import {
  createMemoryDigestionRepository,
  type DigestionRepository,
} from './digestion.repository';

const entry = (id: string, day: string, rating = 3, time = '08:00') => ({
  id,
  day,
  rating,
  loggedAt: `${day}T${time}:00.000Z`,
});

// The local repository has to behave like the memory one the Contexts are tested against.
describe.each<[string, () => Promise<DigestionRepository>]>([
  ['memory', async () => createMemoryDigestionRepository()],
  [
    'local',
    async () => createLocalDigestionRepository(await createMigratedSqlJsDb()),
  ],
])('%s digestion repository', (_name, create) => {
  it('loads a range in the order they were logged', async () => {
    const repo = await create();
    await repo.add(entry('b', '2026-10-18', 4, '19:00'));
    await repo.add(entry('a', '2026-10-18', 2, '07:30'));
    await repo.add(entry('c', '2026-10-20'));
    expect(await repo.load('2026-10-18', '2026-10-19')).toEqual([
      entry('a', '2026-10-18', 2, '07:30'),
      entry('b', '2026-10-18', 4, '19:00'),
    ]);
  });

  it('changes a rating and removes an entry', async () => {
    const repo = await create();
    await repo.add(entry('a', '2026-10-18', 2));
    await repo.add(entry('b', '2026-10-18', 3));
    await repo.rate('a', 5);
    await repo.remove('b');
    expect(await repo.load('2026-10-18', '2026-10-18')).toEqual([
      entry('a', '2026-10-18', 5),
    ]);
  });
});
