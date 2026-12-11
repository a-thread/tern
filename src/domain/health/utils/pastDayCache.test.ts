import { HealthAccess } from '../models/healthAccess';
import type { HealthReader } from '../healthReader';
import { withPastDayCache, withPastDayCacheList } from './pastDayCache';

const now = () => new Date(2026, 11, 10, 9, 0); // today is 2026-12-10

function stepsReader() {
  let access = HealthAccess.Connected;
  const reads: [string, string][] = [];
  const reader: HealthReader<Record<string, number>> & {
    reads: typeof reads;
    revoke: () => void;
  } = {
    reads,
    revoke: () => {
      access = HealthAccess.NeedsPermission;
    },
    status: async () => access,
    connect: async () => {
      access = HealthAccess.Connected;
      return access;
    },
    getRange: async (from, to) => {
      reads.push([from, to]);
      return { '2026-12-07': 5000, '2026-12-09': 7000, '2026-12-10': 100 };
    },
  };
  return reader;
}

describe('withPastDayCache', () => {
  it('reads past days once, then only yesterday and today', async () => {
    const inner = stepsReader();
    const cached = withPastDayCache(inner, now);
    const first = await cached.getRange('2026-12-04', '2026-12-10');
    const second = await cached.getRange('2026-12-04', '2026-12-10');
    expect(second).toEqual(first);
    expect(inner.reads).toEqual([
      ['2026-12-04', '2026-12-10'],
      ['2026-12-09', '2026-12-10'],
    ]);
  });

  it('forgets everything once access is gone, and after connecting again', async () => {
    const inner = stepsReader();
    const cached = withPastDayCache(inner, now);
    await cached.getRange('2026-12-04', '2026-12-10');
    inner.revoke();
    expect(await cached.status()).toBe(HealthAccess.NeedsPermission);
    await cached.connect();
    await cached.getRange('2026-12-04', '2026-12-10');
    expect(inner.reads[1]).toEqual(['2026-12-04', '2026-12-10']);
  });
});

describe('withPastDayCache forget', () => {
  it('reads past days again after forget, so access allowed later shows up', async () => {
    const inner = stepsReader();
    const cached = withPastDayCache(inner, now);
    await cached.getRange('2026-12-04', '2026-12-10');
    cached.forget?.();
    await cached.getRange('2026-12-04', '2026-12-10');
    expect(inner.reads[1]).toEqual(['2026-12-04', '2026-12-10']);
  });
});

describe('withPastDayCacheList', () => {
  it('keeps a cached day whole when a later read returns one of its workouts again', async () => {
    const run = { day: '2026-12-08', id: 'run' };
    const swim = { day: '2026-12-08', id: 'swim' }; // 23:30 to 00:30, so later reads see it too
    let first = true;
    const inner: HealthReader<{ day: string; id: string }[]> = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async () => {
        const list = first ? [run, swim] : [swim];
        first = false;
        return list;
      },
    };
    const cached = withPastDayCacheList(inner, (i) => i.day, now);
    await cached.getRange('2026-12-04', '2026-12-10');
    const again = await cached.getRange('2026-12-04', '2026-12-10');
    expect(again.map((i) => i.id)).toEqual(['run', 'swim']);
  });

  it('keeps each day’s items together, oldest day first', async () => {
    const reads: string[] = [];
    const inner: HealthReader<{ day: string; id: string }[]> = {
      status: async () => HealthAccess.Connected,
      connect: async () => HealthAccess.Connected,
      getRange: async (from) => {
        reads.push(from);
        return [
          { day: '2026-12-10', id: 'c' },
          { day: '2026-12-05', id: 'a' },
          { day: '2026-12-05', id: 'b' },
        ];
      },
    };
    const cached = withPastDayCacheList(inner, (i) => i.day, now);
    await cached.getRange('2026-12-04', '2026-12-10');
    const again = await cached.getRange('2026-12-04', '2026-12-10');
    expect(again.map((i) => i.id)).toEqual(['a', 'b', 'c']);
    expect(reads).toEqual(['2026-12-04', '2026-12-09']);
  });
});
