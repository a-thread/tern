import { act, renderHook } from '@testing-library/react-native';

import type { LocalDb } from '@shared/backend/localDb';
import { createMigratedSqlJsDb } from '@shared/backend/localDb.sqljs';
import { createLocalBackend } from './BackendContext';
import { initialSettings } from './domain/settings/models/appSettings';
import { Onboarding } from './domain/settings/models/onboarding';
import { FirstLaunch, useFirstLaunchUpdate } from './useFirstLaunchUpdate';

const mockUpdates = {
  isEnabled: true,
  isEmbeddedLaunch: true,
  checkForUpdateAsync: jest.fn(),
  fetchUpdateAsync: jest.fn(),
  reloadAsync: jest.fn(),
};
// Getters, so each test's values are read when the hook reads them.
jest.mock('expo-updates', () => ({
  get isEnabled() {
    return mockUpdates.isEnabled;
  },
  get isEmbeddedLaunch() {
    return mockUpdates.isEmbeddedLaunch;
  },
  checkForUpdateAsync: () => mockUpdates.checkForUpdateAsync(),
  fetchUpdateAsync: () => mockUpdates.fetchUpdateAsync(),
  reloadAsync: () => mockUpdates.reloadAsync(),
}));
let mockDb: LocalDb;
const mockOpenLocalDb = jest.fn(async () => mockDb);
jest.mock('@shared/backend/localDb.expo', () => ({
  openLocalDb: () => mockOpenLocalDb(),
}));

beforeEach(async () => {
  jest.useFakeTimers();
  mockDb = await createMigratedSqlJsDb();
  mockUpdates.isEnabled = true;
  mockUpdates.isEmbeddedLaunch = true;
  mockUpdates.checkForUpdateAsync
    .mockReset()
    .mockResolvedValue({ isAvailable: true });
  mockUpdates.fetchUpdateAsync.mockReset().mockResolvedValue({});
  mockUpdates.reloadAsync.mockReset().mockResolvedValue(undefined);
});
afterEach(() => jest.useRealTimers());

async function launch() {
  const hook = renderHook(() => useFirstLaunchUpdate());
  await act(async () => {});
  return hook;
}

describe('useFirstLaunchUpdate', () => {
  it('restarts into a new update on a fresh install, holding the app until then', async () => {
    const { result } = await launch();
    expect(mockUpdates.fetchUpdateAsync).toHaveBeenCalled();
    expect(mockUpdates.reloadAsync).toHaveBeenCalled();
    expect(result.current).toBe(false);
  });

  it('carries on when there is nothing new', async () => {
    mockUpdates.checkForUpdateAsync.mockResolvedValue({ isAvailable: false });
    const { result } = await launch();
    expect(result.current).toBe(true);
    expect(mockUpdates.reloadAsync).not.toHaveBeenCalled();
  });

  it('carries on when offline', async () => {
    jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
    mockUpdates.checkForUpdateAsync.mockRejectedValue(new Error('offline'));
    const { result } = await launch();
    expect(result.current).toBe(true);
  });

  it('carries on when the database will not open', async () => {
    jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
    mockOpenLocalDb.mockRejectedValueOnce(new Error('no database'));
    const { result } = await launch();
    expect(result.current).toBe(true);
  });

  it('carries on when the restart is refused', async () => {
    jest.spyOn(console, 'warn').mockImplementationOnce(() => {});
    mockUpdates.reloadAsync.mockRejectedValue(new Error('cannot restart'));
    const { result } = await launch();
    expect(result.current).toBe(true);
  });

  it('carries on when the restart never happens', async () => {
    const { result } = await launch();
    expect(mockUpdates.reloadAsync).toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(FirstLaunch.WAIT_MS));
    expect(result.current).toBe(true);
  });

  it('gives up on a slow download, and never restarts once the app is showing', async () => {
    let finish = () => {};
    mockUpdates.fetchUpdateAsync.mockReturnValue(
      new Promise<void>((resolve) => (finish = resolve)),
    );
    const { result } = await launch();
    expect(result.current).toBe(false);

    await act(async () => jest.advanceTimersByTime(FirstLaunch.WAIT_MS));
    expect(result.current).toBe(true);

    await act(async () => finish());
    expect(mockUpdates.reloadAsync).not.toHaveBeenCalled();
  });

  it('leaves a phone that is already set up alone', async () => {
    await createLocalBackend(mockDb).settings.save({
      ...initialSettings,
      onboarding: Onboarding.DONE,
    });
    const { result } = await launch();
    expect(result.current).toBe(true);
    expect(mockUpdates.checkForUpdateAsync).not.toHaveBeenCalled();
  });

  it('still updates when setup was left partway', async () => {
    await createLocalBackend(mockDb).settings.save({
      ...initialSettings,
      onboarding: Onboarding.NEW,
    });
    await launch();
    expect(mockUpdates.reloadAsync).toHaveBeenCalled();
  });

  it('does not wait when already running an update, or where updates are off', async () => {
    mockUpdates.isEmbeddedLaunch = false;
    expect((await launch()).result.current).toBe(true);

    mockUpdates.isEmbeddedLaunch = true;
    mockUpdates.isEnabled = false;
    expect((await launch()).result.current).toBe(true);
    expect(mockUpdates.checkForUpdateAsync).not.toHaveBeenCalled();
  });
});
